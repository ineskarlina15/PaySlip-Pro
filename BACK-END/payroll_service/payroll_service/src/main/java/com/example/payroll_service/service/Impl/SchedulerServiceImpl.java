package com.example.payroll_service.service.Impl;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import com.example.payroll_service.entity.SlipGaji;
import com.example.payroll_service.repository.SlipGajiRepository;
import com.example.payroll_service.service.EmailService;
import com.example.payroll_service.service.SchedulerService;

@Service
public class SchedulerServiceImpl implements SchedulerService {
    private static final Logger log = LoggerFactory.getLogger(SchedulerServiceImpl.class); //Menggunakan SLF4J untuk mencatat log (informasi, warning, error) ke console/file. Ini sangat penting untuk memantau eksekusi scheduler di server produksi.


    private final SlipGajiRepository slipGajiRepository;
    private final EmailService emailService;

    public SchedulerServiceImpl(SlipGajiRepository slipGajiRepository, EmailService emailService) {
        this.slipGajiRepository = slipGajiRepository;
        this.emailService = emailService;
    }

    @Override
    @Scheduled(cron = "${payroll.scheduler.kirim-slip.cron:0 0 9 * * *}", zone = "Asia/Jakarta") //setiap jam 9 pagi
    public void kirimEmailSlipGajiOtomatis() {
        List<SlipGaji> listSlipGaji = slipGajiRepository.findByStatusKirimEmailFalseOrStatusKirimEmailIsNull(); //mencari yang belum pernah terkirim atau belum di set

        if (listSlipGaji.isEmpty()) {
            log.info("Scheduler slip gaji: tidak ada email yang perlu dikirim");
            return;
        }

        log.info("Scheduler slip gaji: mulai kirim {} slip gaji", listSlipGaji.size());

        for (SlipGaji slipGaji : listSlipGaji) {
            try {
                emailService.kirimEmailSlipGaji(slipGaji.getId());
                log.info("Scheduler slip gaji: berhasil kirim slip id {}", slipGaji.getId());
            } catch (Exception e) {
                log.warn("Scheduler slip gaji: gagal kirim slip id {} - {}", slipGaji.getId(), e.getMessage());
            }
        }
    }
}
    // 1. Ambil semua slip dengan statusKirimEmail = false/null
    // 2. Kirim satu per satu via EmailService
    // 3. Log info/warning