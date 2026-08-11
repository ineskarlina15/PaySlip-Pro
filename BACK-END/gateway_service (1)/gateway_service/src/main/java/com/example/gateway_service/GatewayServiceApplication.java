package com.example.gateway_service;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class GatewayServiceApplication {

	public static void main(String[] args) {
		SpringApplication.run(GatewayServiceApplication.class, args);
	}

	/* File ini adalah entry point dari gateway service. Saat aplikasi dijalankan, 
	Spring Boot akan membaca konfigurasi, membuat bean (objek yang dikelola spring), 
	dan menjalankan gateway di port yang sudah ditentukan. */
}
