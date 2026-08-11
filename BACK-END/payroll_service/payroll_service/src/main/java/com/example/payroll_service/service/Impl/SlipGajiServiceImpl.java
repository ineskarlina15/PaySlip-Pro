package com.example.payroll_service.service.Impl;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.payroll_service.entity.Karyawan;
import com.example.payroll_service.entity.PeriodeGaji;
import com.example.payroll_service.entity.SlipGaji;
import com.example.payroll_service.payload.req.SlipGajiReq;
import com.example.payroll_service.payload.res.SlipGajiRes;
import com.example.payroll_service.repository.KaryawanRepository;
import com.example.payroll_service.repository.PeriodeGajiRepository;
import com.example.payroll_service.repository.SlipGajiRepository;
import com.example.payroll_service.service.SlipGajiService;
import com.example.payroll_service.utility.SimplePdfUtil;

@Service
public class SlipGajiServiceImpl implements SlipGajiService{
    @Autowired
    SlipGajiRepository slipGajiRepository;
    @Autowired
    KaryawanRepository karyawanRepository;
    @Autowired
    PeriodeGajiRepository periodeGajiRepository;

    @Override
    public List<SlipGajiRes> getDataSlipGaji() throws Exception {
        try {
            List<SlipGaji> listSlipGaji = slipGajiRepository.searchSlipGaji(null, null, null, null, null);
            List<SlipGajiRes> result = new ArrayList<>();
            for (SlipGaji slipGaji : listSlipGaji) {
                SlipGajiRes res = setResponse(slipGaji);
                result.add(res);
            }
            return result;
        } catch (Exception e) {
            throw new Exception(e.getMessage());
        }
    }

    @Override
    public SlipGajiRes getDataSlipGajiById(Integer slipGajiId) throws Exception {
        try {
            SlipGaji slipGaji = slipGajiRepository.findById(slipGajiId).orElse(null);
            if (slipGaji == null) {
                throw new Exception("Data slip gaji tidak ditemukan");
            }
            validateKaryawanAccess(slipGaji.getKaryawan());
            return setResponse(slipGaji);
        } catch (AccessDeniedException e) {
            throw e;
        } catch (Exception e) {
            throw new Exception(e.getMessage());
        }
    }

    //Filter multi-kriteria via searchSlipGaji() JPQL
    @Override
    public List<SlipGajiRes> searchDataSlipGaji(
            String keyword,
            Integer karyawanId,
            Integer bulan,
            Integer tahun,
            Boolean statusKirimEmail
    ) throws Exception {
        try {
            List<SlipGaji> listSlipGaji = slipGajiRepository.searchSlipGaji(
                    keyword == null ? null : keyword.trim(),
                    karyawanId,
                    bulan,
                    tahun,
                    statusKirimEmail
            );

            List<SlipGajiRes> result = new ArrayList<>();
            for (SlipGaji slipGaji : listSlipGaji) {
                result.add(setResponse(slipGaji));
            }

            return result;
        } catch (Exception e) {
            throw new Exception(e.getMessage());
        }
    }

    //Slip gaji per karyawan + validasi akses
    @Override
    public List<SlipGajiRes> getDataSlipGajiByKaryawanId(Integer karyawanId) throws Exception {
        try {
            Karyawan karyawan = karyawanRepository.findById(karyawanId).orElse(null);
            if (karyawan == null) {
                throw new Exception("Data karyawan tidak ditemukan");
            }
            validateKaryawanAccess(karyawan);

            List<SlipGaji> listSlipGaji = slipGajiRepository.findByKaryawanId(karyawanId);
            List<SlipGajiRes> result = new ArrayList<>();
            for (SlipGaji slipGaji : listSlipGaji) {
                SlipGajiRes res = setResponse(slipGaji);
                result.add(res);
            }

            return result;
        } catch (AccessDeniedException e) {
            throw e;
        } catch (Exception e) {
            throw new Exception(e.getMessage());
        }
    }

    /**
     * Menghasilkan file PDF slip gaji berdasarkan ID slip yang dipilih.
     * Method ini mengambil data slip dari database, memvalidasi hak akses pengguna,
     * menyusun isi dokumen dalam bentuk daftar teks, lalu mengubahnya menjadi file PDF.
     */
    @Override
    public byte[] exportSlipGajiPdf(Integer slipGajiId) throws Exception {
        try {
            SlipGaji slipGaji = slipGajiRepository.findById(slipGajiId).orElse(null);
            if (slipGaji == null) {
                throw new Exception("Data slip gaji tidak ditemukan");
            }
            validateKaryawanAccess(slipGaji.getKaryawan());

            List<String> lines = new ArrayList<>();
            lines.add("Periode: " + slipGaji.getPeriodeGaji().getBulan() + "/" + slipGaji.getPeriodeGaji().getTahun());
            lines.add("NIP: " + slipGaji.getKaryawan().getNip());
            lines.add("Nama: " + slipGaji.getKaryawan().getNama());
            lines.add("Jabatan: " + slipGaji.getKaryawan().getJabatan());
            lines.add("Status PTKP: " + slipGaji.getKaryawan().getPtkp().getKodePtkp());
            lines.add("NPWP: " + formatNpwp(slipGaji.getKaryawan()));
            lines.add("Metode pajak: " + slipGaji.getMetodePph21());
            lines.add("Gaji pokok: " + slipGaji.getGajiPokok());
            lines.add("Tunjangan: " + slipGaji.getTunjanganJabatan());
            lines.add("Bonus/THR: " + slipGaji.getBonus());
            lines.add("Tunjangan pajak: " + slipGaji.getGrossUpTambahan());
            lines.add("Total bruto: " + slipGaji.getGajiBruto());
            lines.add("Total potongan: " + slipGaji.getPengurangPajak());
            lines.add("PPh21: " + slipGaji.getPph21());
            lines.add("Take home pay: " + slipGaji.getTakeHomePay());
            lines.add("Tanggal generate: " + slipGaji.getCreatedAt());
            lines.add("Status email: " + (Boolean.TRUE.equals(slipGaji.getStatusKirimEmail()) ? "TERKIRIM" : "BELUM TERKIRIM"));
            return SimplePdfUtil.createPdf("Slip Gaji PaySlip Pro", lines);
        } catch (AccessDeniedException e) {
            throw e;
        } catch (Exception e) {
            throw new Exception(e.getMessage());
        }
    }

    @Override
    public List<SlipGajiRes> getDataSlipGajiByPeriodeId(Integer periodeId) throws Exception {
        try {
            PeriodeGaji periodeGaji = periodeGajiRepository.findById(periodeId).orElse(null);
            if (periodeGaji == null) {
                throw new Exception("Data periode gaji tidak ditemukan");
            }

            List<SlipGaji> listSlipGaji = slipGajiRepository.findByPeriodeGajiId(periodeId);
            List<SlipGajiRes> result = new ArrayList<>();
            for (SlipGaji slipGaji : listSlipGaji) {
                SlipGajiRes res = setResponse(slipGaji);
                result.add(res);
            }

            return result;
        } catch (Exception e) {
            throw new Exception(e.getMessage());
        }
    }
    
    //Cegah duplikasi existsByPeriodeGajiIdAndKaryawanId()
    @Override
    public void insertDataSlipGaji(SlipGajiReq payload) throws Exception {
        try {
            PeriodeGaji periodeGaji = periodeGajiRepository.findById(payload.getPeriodeIdReq()).orElse(null);
            if (periodeGaji == null) {
                throw new Exception("Data periode gaji tidak ditemukan");
            }
            Karyawan karyawan = karyawanRepository.findById(payload.getKaryawanIdReq()).orElse(null);
            if (karyawan == null) {
                throw new Exception("Data karyawan tidak ditemukan");
            }
            if (slipGajiRepository.existsByPeriodeGajiIdAndKaryawanId(payload.getPeriodeIdReq(),payload.getKaryawanIdReq())) {
                throw new Exception("Slip gaji karyawan pada periode ini sudah tersedia");
            }
            SlipGaji slipGaji = new SlipGaji();
            setData(slipGaji, payload, periodeGaji, karyawan);
            slipGaji.setCreatedAt(LocalDateTime.now());
            slipGajiRepository.save(slipGaji);
        } catch (Exception e) {
            throw new Exception(e.getMessage());
        }
    }

    @Override
    public void updateDataSlipGaji(Integer slipGajiId,SlipGajiReq payload) throws Exception {
        try {
            SlipGaji slipGaji = slipGajiRepository.findById(slipGajiId).orElse(null);
            if (slipGaji == null) {
                throw new Exception("Data slip gaji tidak ditemukan");
            }
            PeriodeGaji periodeGaji = periodeGajiRepository.findById(payload.getPeriodeIdReq()).orElse(null);
            if (periodeGaji == null) {
                throw new Exception("Data periode gaji tidak ditemukan");
            }
            Karyawan karyawan = karyawanRepository.findById(payload.getKaryawanIdReq()).orElse(null);
            if (karyawan == null) {
                throw new Exception("Data karyawan tidak ditemukan");
            }
            if (slipGajiRepository.existsByPeriodeGajiIdAndKaryawanId(payload.getPeriodeIdReq(),payload.getKaryawanIdReq())
                    && (!slipGaji.getPeriodeGaji().getId().equals(payload.getPeriodeIdReq())
                    || !slipGaji.getKaryawan().getId().equals(payload.getKaryawanIdReq()))) 
            {
                throw new Exception("Slip gaji karyawan pada periode ini sudah tersedia");
            }
            setData(slipGaji, payload, periodeGaji, karyawan);
            slipGajiRepository.save(slipGaji);
        } catch (Exception e) {
            throw new Exception(e.getMessage());
        }
    }
    
    @Override
    public void deleteDataSlipGaji(Integer slipGajiId) throws Exception {
        try {
            SlipGaji slipGaji = slipGajiRepository.findById(slipGajiId).orElse(null);
            if (slipGaji == null) {
                throw new Exception("Data slip gaji tidak ditemukan");
            }
            slipGajiRepository.delete(slipGaji);
        } catch (Exception e) {
            throw new Exception(e.getMessage());
        }
    }

    //mengisi entity dari payload, termasuk semua nominal, relasi, status email, dll.
    private void setData(SlipGaji slipGaji,SlipGajiReq payload,PeriodeGaji periodeGaji,Karyawan karyawan) {
        slipGaji.setPeriodeGaji(periodeGaji);
        slipGaji.setKaryawan(karyawan);

        slipGaji.setGajiPokok(payload.getGajiPokokReq());
        slipGaji.setTunjanganJabatan(payload.getTunjanganJabatanReq());
        slipGaji.setBonus(payload.getBonusReq());

        slipGaji.setJkkPerusahaan(payload.getJkkPerusahaanReq());
        slipGaji.setJkmPerusahaan(payload.getJkmPerusahaanReq());
        slipGaji.setJpkPerusahaan(payload.getJpkPerusahaanReq());
        slipGaji.setJhtKaryawan(payload.getJhtKaryawanReq());
        slipGaji.setJpKaryawan(payload.getJpKaryawanReq());
        slipGaji.setIuranPensiun(payload.getIuranPensiunReq());

        slipGaji.setGajiBruto(payload.getGajiBrutoReq());
        slipGaji.setPengurangPajak(payload.getPengurangPajakReq());
        slipGaji.setPenghasilanNeto(payload.getPenghasilanNetoReq());

        slipGaji.setMetodePph21(payload.getMetodePph21Req());
        slipGaji.setSkemaPph21(payload.getSkemaPph21Req());
        slipGaji.setKategoriTer(payload.getKategoriTerReq());

        slipGaji.setTarifPph21(payload.getTarifPph21Req());
        slipGaji.setPph21(payload.getPph21Req());
        slipGaji.setPph21DitanggungSiapa(payload.getPph21DitanggungSiapaReq());
        slipGaji.setGrossUpTambahan(payload.getGrossUpTambahanReq());

        slipGaji.setTakeHomePay(payload.getTakeHomePayReq());
        slipGaji.setTotalBebanPerusahaan(payload.getTotalBebanPerusahaanReq());

        slipGaji.setPdfPath(payload.getPdfPathReq());
        slipGaji.setStatusKirimEmail(payload.getStatusKirimEmailReq());
    }

    //Mapping entity → DTO lengkap (termasuk data periode, karyawan, semua nominal)
    private SlipGajiRes setResponse(SlipGaji slipGaji) {
        SlipGajiRes res = new SlipGajiRes();
        PeriodeGaji periodeGaji = slipGaji.getPeriodeGaji();
        Karyawan karyawan = slipGaji.getKaryawan();

        res.setSlipGajiIdRes(slipGaji.getId());

        if (periodeGaji != null) {
            res.setPeriodeIdRes(periodeGaji.getId());
            res.setBulanRes(periodeGaji.getBulan());
            res.setTahunRes(periodeGaji.getTahun());
        }

        if (karyawan != null) {
            res.setKaryawanIdRes(karyawan.getId());
            res.setNamaKaryawanRes(karyawan.getNama());
            res.setNipRes(karyawan.getNip());
        }

        res.setGajiPokokRes(slipGaji.getGajiPokok());
        res.setTunjanganJabatanRes(slipGaji.getTunjanganJabatan());
        res.setBonusRes(slipGaji.getBonus());

        res.setJkkPerusahaanRes(slipGaji.getJkkPerusahaan());
        res.setJkmPerusahaanRes(slipGaji.getJkmPerusahaan());
        res.setJpkPerusahaanRes(slipGaji.getJpkPerusahaan());
        res.setJhtKaryawanRes(slipGaji.getJhtKaryawan());
        res.setJpKaryawanRes(slipGaji.getJpKaryawan());
        res.setIuranPensiunRes(slipGaji.getIuranPensiun());

        res.setGajiBrutoRes(slipGaji.getGajiBruto());
        res.setPengurangPajakRes(slipGaji.getPengurangPajak());
        res.setPenghasilanNetoRes(slipGaji.getPenghasilanNeto());

        res.setMetodePph21Res(slipGaji.getMetodePph21());
        res.setSkemaPph21Res(slipGaji.getSkemaPph21());
        res.setKategoriTerRes(slipGaji.getKategoriTer());

        res.setTarifPph21Res(slipGaji.getTarifPph21());
        res.setPph21Res(slipGaji.getPph21());
        res.setPph21DitanggungSiapaRes(slipGaji.getPph21DitanggungSiapa());
        res.setGrossUpTambahanRes(slipGaji.getGrossUpTambahan());

        res.setTakeHomePayRes(slipGaji.getTakeHomePay());
        res.setTotalBebanPerusahaanRes(slipGaji.getTotalBebanPerusahaan());

        res.setPdfPathRes(slipGaji.getPdfPath());
        res.setStatusKirimEmailRes(slipGaji.getStatusKirimEmail());
        res.setCreatedAtRes(slipGaji.getCreatedAt());

        return res;
    }

    private String formatNpwp(Karyawan karyawan) {
        if (karyawan == null || Boolean.FALSE.equals(karyawan.getPunyaNpwp())) {
            return "Tidak punya NPWP";
        }

        return karyawan.getNpwp() == null || karyawan.getNpwp().isBlank()
                ? "-"
                : karyawan.getNpwp();
    }

    //Sama: role KARYAWAN hanya bisa lihat slip sendiri
    private void validateKaryawanAccess(Karyawan karyawan) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) {
            return;
        }

        boolean isKaryawan = auth.getAuthorities().stream()
                .anyMatch(authority -> "ROLE_KARYAWAN".equals(authority.getAuthority()));
        if (!isKaryawan) {
            return;
        }

        Object credentials = auth.getCredentials();
        if (credentials instanceof Integer userId && karyawan.getIdUser().equals(userId)) {
            return;
        }

        if (!karyawan.getEmail().equalsIgnoreCase(auth.getName())) {
            throw new AccessDeniedException("Karyawan hanya boleh mengakses slip gaji miliknya sendiri");
        }
    }

}
