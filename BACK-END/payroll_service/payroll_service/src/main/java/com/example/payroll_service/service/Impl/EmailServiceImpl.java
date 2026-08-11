package com.example.payroll_service.service.Impl;

import java.time.LocalDateTime;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import com.example.payroll_service.entity.LogEmail;
import com.example.payroll_service.entity.SlipGaji;
import com.example.payroll_service.repository.LogEmailRepository;
import com.example.payroll_service.repository.SlipGajiRepository;
import com.example.payroll_service.service.EmailService;

@Service
public class EmailServiceImpl implements EmailService {
    @Autowired
    SlipGajiRepository slipGajiRepository;

    @Autowired
    LogEmailRepository logEmailRepository;

    @Autowired(required = false)
    JavaMailSender javaMailSender;

    @Override
    public void kirimEmailSlipGaji(Integer slipGajiId) throws Exception {
        SlipGaji slipGaji = null;
        LogEmail logEmail = null;

        try {
            slipGaji = slipGajiRepository.findById(slipGajiId).orElse(null);
            if (slipGaji == null) {
                throw new Exception("Data slip gaji tidak ditemukan");
            }

            String emailTujuan = slipGaji.getKaryawan().getEmail();
            if (emailTujuan == null || emailTujuan.trim().isEmpty()) {
                throw new Exception("Email karyawan belum tersedia");
            }

            logEmail = new LogEmail();
            logEmail.setSlipGaji(slipGaji);
            logEmail.setEmailTujuan(emailTujuan);
            logEmail.setSentAt(LocalDateTime.now());

            if (javaMailSender == null) {
                throw new Exception("Konfigurasi email SMTP belum tersedia");
            }

            SimpleMailMessage message = new SimpleMailMessage(); //SimpleMailMessage digunakan untuk email teks biasa (plain text), bukan HTML dan tanpa attachment.
            message.setTo(emailTujuan);
            message.setSubject("Slip Gaji PaySlip Pro - " + slipGaji.getPeriodeGaji().getBulan() + "/"   + slipGaji.getPeriodeGaji().getTahun());
            message.setText(setIsiEmailSlipGaji(slipGaji));

            javaMailSender.send(message);

            slipGaji.setStatusKirimEmail(true);
            slipGajiRepository.save(slipGaji);

            logEmail.setStatus("TERKIRIM");
            logEmailRepository.save(logEmail);
        } catch (Exception e) {
            if (slipGaji != null) {
                slipGaji.setStatusKirimEmail(false);
                slipGajiRepository.save(slipGaji);
            }

            if (logEmail != null) {
                logEmail.setStatus("GAGAL");
                logEmailRepository.save(logEmail);
            }

            throw new Exception(e.getMessage());
        }
    }

    private String setIsiEmailSlipGaji(SlipGaji slipGaji) {
        String isiEmail = "";
        isiEmail += "Halo " + slipGaji.getKaryawan().getNama() + ",\n\n";
        isiEmail += "Berikut ringkasan slip gaji Anda dari PaySlip Pro.\n\n";
        isiEmail += "Periode: " + slipGaji.getPeriodeGaji().getBulan() + "/" + slipGaji.getPeriodeGaji().getTahun() + "\n";
        isiEmail += "NIP: " + slipGaji.getKaryawan().getNip() + "\n";
        isiEmail += "Gaji Bruto: " + setDefaultZero(slipGaji.getGajiBruto()) + "\n";
        isiEmail += "PPh21: " + setDefaultZero(slipGaji.getPph21()) + "\n";
        isiEmail += "Metode PPh21: " + slipGaji.getMetodePph21() + "\n";
        isiEmail += "Skema PPh21: " + slipGaji.getSkemaPph21() + "\n";
        isiEmail += "Take Home Pay: " + setDefaultZero(slipGaji.getTakeHomePay()) + "\n\n";
        isiEmail += "Terima kasih.\n";
        isiEmail += "PaySlip Pro";

        return isiEmail;
    }

    private java.math.BigDecimal setDefaultZero(java.math.BigDecimal value) {
        if (value == null) {
            return java.math.BigDecimal.ZERO;
        }

        return value;
    }
}

/*  // 1. Cari slip gaji + email karyawan
    // 2. Build template teks (nama, periode, bruto, PPh21, THP)
    // 3. Kirim via JavaMailSender (SMTP)
    // 4. Jika sukses → status TERKIRIM, jika gagal → GAGAL (disimpan ke LogEmail)
} */