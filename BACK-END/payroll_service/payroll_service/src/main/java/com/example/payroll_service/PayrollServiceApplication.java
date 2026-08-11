 package com.example.payroll_service;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling //Mengaktifkan fitur scheduler.
public class PayrollServiceApplication {
	public static void main(String[] args) {
		SpringApplication.run(PayrollServiceApplication.class, args);
	}

}  
