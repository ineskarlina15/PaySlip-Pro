package com.example.gateway_service.filter;

import java.net.InetSocketAddress;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;

import reactor.core.publisher.Mono;

@Component //membuat class ini otomatis dideteksi spring
public class RateLimitFilter implements GlobalFilter, Ordered { 
    /*GlobalFilter artinya filter ini berlaku untuk semua request yang lewat gateway.
    Ordered dipakai untuk menentukan urutan filter.*/

    //membuat penyimpanan data request per IP, ConcurrentHashMap? karena gateway bisa menerima banyak request dalam waktu bersamaan
    private final Map<String, RequestCounter> requestCounters = new ConcurrentHashMap<>();

    @Value("${gateway.rate-limit.max-request:300}")
    private int maxRequest;

    @Value("${gateway.rate-limit.window-second:30}")
    private long windowSecond;

    //method ini otomatis dijalankan setiap ada request masuk ke gateway
    @Override
    public Mono<Void> filter(
            ServerWebExchange exchange, //berisi data request dan response
            org.springframework.cloud.gateway.filter.GatewayFilterChain chain /*diapakai untuk meneruskan request ke filter berikutnya atau ke service tujuan*/
    ) {
        String clientIp = getClientIp(exchange);
        Instant now = Instant.now(); /* mengambil waktu sekarang */

        /*  requestCounters.compute() dipakai untuk memperbarui data request berdasarkan IP client. */
        RequestCounter counter = requestCounters.compute(
                clientIp,
                (ip, oldCounter) -> {
                    if (oldCounter == null || oldCounter.isExpired(now)) {
                        return new RequestCounter(now, windowSecond);
                    }

                    oldCounter.increment();
                    return oldCounter;
                }
        );

        if (counter.getTotalRequest() > maxRequest) {
            exchange.getResponse().setStatusCode(HttpStatus.TOO_MANY_REQUESTS);
            exchange.getResponse().getHeaders().setContentType(
                    MediaType.APPLICATION_JSON
            );

            String body = """
                    {"error":"Terlalu banyak request. Silakan coba lagi nanti."}
                    """;

            byte[] bytes = body.getBytes();
            return exchange.getResponse().writeWith(
                    Mono.just(exchange.getResponse().bufferFactory().wrap(bytes))
            );
        }

        return chain.filter(exchange);
    }

    /*Method getOrder() digunakan untuk menentukan prioritas filter.
    Karena nilainya -1, filter ini dijalankan lebih awal saat request masuk.*/
    @Override
    public int getOrder() {
        return -1; //filter ini dijalankan lebih awal
    }

    /*Method ini digunakan untuk mengambil IP client dari request */
    private String getClientIp(ServerWebExchange exchange) {
        String forwardedFor = exchange.getRequest()
                .getHeaders()
                .getFirst("X-Forwarded-For"); /* X-Forwarded-For biasanya dipakai kalau aplikasi berada di belakang
                                                            proxy atau load balancer. */

        if (forwardedFor != null && !forwardedFor.isBlank()) {
            return forwardedFor.split(",")[0].trim();
        }

        InetSocketAddress remoteAddress =
                exchange.getRequest().getRemoteAddress();

        if (remoteAddress == null || remoteAddress.getAddress() == null) {
            return "unknown";
        }

        return remoteAddress.getAddress().getHostAddress();
    }

    //Fungsinya menyimpan data request untuk satu IP.
    private static class RequestCounter {
        private final Instant startTime;
        private final long windowSecond;
        private final AtomicInteger totalRequest = new AtomicInteger(1);

        RequestCounter(Instant startTime, long windowSecond) {
            this.startTime = startTime;
            this.windowSecond = windowSecond;
        }

        //method ini menambah jumlah request sebanyak 1
        void increment() {
            totalRequest.incrementAndGet();
        }

        ///method ini mengambil jumlah request saat ini
        int getTotalRequest() {
            return totalRequest.get();
        }

        boolean isExpired(Instant now) {
            Duration duration = Duration.between(startTime, now);
            return duration.getSeconds() >= windowSecond;
        }
    }
}

/* 
  RateLimitFilter adalah filter global pada gateway yang membatasi jumlah request berdasarkan IP client. 
  Setiap IP disimpan dalam ConcurrentHashMap dengan data jumlah request dan waktu mulai. 
  Jika request masih dalam batas, request diteruskan dengan chain.filter(exchange). 
  Jika jumlah request melebihi batas, gateway langsung mengembalikan response JSON dengan status 429 Too Many Requests. 
  Batas maksimal request diambil dari application.properties, yaitu 300 request dalam 30 detik.
 */