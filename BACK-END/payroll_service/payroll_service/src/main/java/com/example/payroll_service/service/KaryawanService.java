package com.example.payroll_service.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.example.payroll_service.payload.req.KaryawanReq;
import com.example.payroll_service.payload.res.KaryawanRes;

@Service
public interface KaryawanService {
    public List<KaryawanRes> getDataKaryawan() throws Exception;

    public List<KaryawanRes> searchDataKaryawan(String keyword) throws Exception;

    public KaryawanRes getDataKaryawanById(Integer karyawanId) throws Exception;

    public KaryawanRes getDataKaryawanByUserId(Integer userId) throws Exception;

    public void insertDataKaryawan(KaryawanReq payload) throws Exception;

    public void updateDataKaryawan(Integer karyawanId, KaryawanReq payload) throws Exception;

    public void deleteDataKaryawan(Integer karyawanId) throws Exception;

    public byte[] downloadTemplateKaryawanExcel() throws Exception;

    public byte[] exportKaryawanExcel() throws Exception;

    public Integer uploadKaryawanExcel(MultipartFile file) throws Exception;
}
