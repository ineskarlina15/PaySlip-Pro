package com.example.payroll_service.service.Impl;

import java.util.ArrayList;
import java.util.List;
import java.math.BigDecimal;
import java.math.RoundingMode;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.example.payroll_service.entity.DetailPph21;
import com.example.payroll_service.entity.SlipGaji;
import com.example.payroll_service.payload.res.DetailPph21Res;
import com.example.payroll_service.repository.DetailPph21Repository;
import com.example.payroll_service.repository.SlipGajiRepository;
import com.example.payroll_service.service.DetailPph21Service;

@Service
public class DetailPph21ServiceImpl implements DetailPph21Service {
    @Autowired
    DetailPph21Repository detailPph21Repository;
    @Autowired
    SlipGajiRepository slipGajiRepository;

    //Ambil detail + hitung rincian:
    /*  - hitungBrutoAwal() = gaji pokok + tunjangan + bonus + BPJS
        - hitungPph21Dipotong() → Jika PERUSAHAAN/GROSS_UP → 0 atau grossUpTambahan
        - hitungPph21DitanggungPerusahaan() → Jika PERUSAHAAN → nilai PPh21
        - buildRumusPerhitungan() → Teks: "Jan-Nov: TER" / "Des: Progresif" */
    @Override
    public List<DetailPph21Res> getDataDetailPph21BySlipGajiId(Integer slipGajiId) throws Exception {
        try {
            //1. validasi slip gaji
            SlipGaji slipGaji = slipGajiRepository.findById(slipGajiId).orElse(null);
            if (slipGaji == null) {
                throw new Exception("Data slip gaji tidak ditemukan");
            }
            //2. cek hak akses
            validateKaryawanAccess(slipGaji);

            List<DetailPph21> listDetailPph21 = detailPph21Repository.findBySlipGajiId(slipGajiId); //3. ambil data detail pph21 dari database
            List<DetailPph21Res> result = new ArrayList<>(); //4. mapping ke response (proses inti)

            for (DetailPph21 detailPph21 : listDetailPph21) {
                DetailPph21Res res = setResponse(detailPph21); //semua logika perhitungan ada disini
                result.add(res);
            }

            return result;
        } catch (AccessDeniedException e) {
            throw e;
        } catch (Exception e) {
            throw new Exception(e.getMessage());
        }
    }

    /*Method ini adalah jantung dari service ini. Ia mengambil satu DetailPph21 (yang sudah menyimpan hasil akhir PPh21, PKP, dll), 
    lalu menggabungkannya dengan data SlipGaji dan menghitung ulang beberapa komponen tambahan yang tidak tersimpan di database tetapi diperlukan untuk laporan. */
    private DetailPph21Res setResponse(DetailPph21 detailPph21) {
        SlipGaji slipGaji = detailPph21.getSlipGaji();
        DetailPph21Res res = new DetailPph21Res();

        res.setDetailPph21IdRes(detailPph21.getId());
        res.setSlipGajiIdRes(slipGaji.getId());
        res.setKaryawanIdRes(slipGaji.getKaryawan().getId());
        res.setNipRes(slipGaji.getKaryawan().getNip());
        res.setNamaKaryawanRes(slipGaji.getKaryawan().getNama());
        res.setJabatanRes(slipGaji.getKaryawan().getJabatan());
        res.setStatusPtkpRes(slipGaji.getKaryawan().getPtkp().getKodePtkp());
        res.setPeriodeIdRes(slipGaji.getPeriodeGaji().getId());
        res.setPeriodeGajiRes(slipGaji.getPeriodeGaji().getBulan() + "/" + slipGaji.getPeriodeGaji().getTahun());
        res.setBulanRes(slipGaji.getPeriodeGaji().getBulan());
        res.setTahunRes(slipGaji.getPeriodeGaji().getTahun());
        res.setJenisPerhitunganRes(detailPph21.getJenisPerhitungan());
        res.setKategoriTerRes(detailPph21.getKategoriTer());
        res.setTarifRes(detailPph21.getTarif());
        res.setTarifTerRes(detailPph21.getTarif());
        res.setMetodePajakRes(slipGaji.getMetodePph21());
        res.setGajiPokokRes(setDefaultZero(slipGaji.getGajiPokok()));
        res.setTunjanganRes(setDefaultZero(slipGaji.getTunjanganJabatan()));
        res.setBonusThrRes(setDefaultZero(slipGaji.getBonus()));
        res.setBrutoAwalRes(hitungBrutoAwal(slipGaji));
        res.setTunjanganPajakRes(setDefaultZero(slipGaji.getGrossUpTambahan()));
        res.setBrutoSetelahGrossUpRes(setDefaultZero(slipGaji.getGajiBruto()));
        res.setBpjsKesehatanRes(setDefaultZero(slipGaji.getJpkPerusahaan()));
        res.setBpjsKetenagakerjaanRes(setDefaultZero(slipGaji.getJkkPerusahaan()).add(setDefaultZero(slipGaji.getJkmPerusahaan())));
        res.setIuranPensiunRes(setDefaultZero(slipGaji.getIuranPensiun()));
        res.setTotalPengurangRes(setDefaultZero(slipGaji.getPengurangPajak()));
        res.setPenghasilanBrutoRes(detailPph21.getPenghasilanBruto());
        res.setPenghasilanNetoRes(detailPph21.getPenghasilanNeto());
        res.setPtkpRes(detailPph21.getPtkp());
        res.setPkpRes(detailPph21.getPkp());
        res.setPph21Res(detailPph21.getPph21());
        res.setPph21DipotongRes(hitungPph21Dipotong(slipGaji));
        res.setPph21DitanggungPerusahaanRes(hitungPph21DitanggungPerusahaan(slipGaji));
        res.setTakeHomePayRes(setDefaultZero(slipGaji.getTakeHomePay()));
        res.setRumusPerhitunganRes(buildRumusPerhitungan(slipGaji, detailPph21));
        res.setBrutoBulananTerRes(setDefaultZero(slipGaji.getGajiBruto()));

        if (Integer.valueOf(12).equals(slipGaji.getPeriodeGaji().getBulan())) {
            setDasarTahunanDesember(res, slipGaji);
        }

        return res;
    }

    /*  - Hitung bruto setahun, iuran setahun, biaya jabatan, PKP, PPh21 terutang setahun
        - Total PPh21 Jan-Nov → PPh21 Desember */
    private void setDasarTahunanDesember(DetailPph21Res res, SlipGaji slipGaji) {
        List<SlipGaji> listSlipGaji = slipGajiRepository.findByKaryawanId(slipGaji.getKaryawan().getId());
        BigDecimal brutoSetahun = BigDecimal.ZERO;
        BigDecimal iuranSetahun = BigDecimal.ZERO;
        BigDecimal totalPph21JanuariNovember = BigDecimal.ZERO;
        BigDecimal pph21TerutangSetahun = BigDecimal.ZERO;

        for (SlipGaji item : listSlipGaji) {
            if (item.getPeriodeGaji() != null
                    && slipGaji.getPeriodeGaji().getTahun().equals(item.getPeriodeGaji().getTahun())) {
                brutoSetahun = brutoSetahun.add(setDefaultZero(item.getGajiBruto()));
                iuranSetahun = iuranSetahun
                        .add(setDefaultZero(item.getJhtKaryawan()))
                        .add(setDefaultZero(item.getJpKaryawan()))
                        .add(setDefaultZero(item.getIuranPensiun()));
                pph21TerutangSetahun = pph21TerutangSetahun.add(setDefaultZero(item.getPph21()));

                if (item.getPeriodeGaji().getBulan() >= 1 && item.getPeriodeGaji().getBulan() <= 11) {
                    totalPph21JanuariNovember = totalPph21JanuariNovember.add(setDefaultZero(item.getPph21()));
                }
            }
        }

        BigDecimal biayaJabatan = hitungBiayaJabatan(brutoSetahun);
        BigDecimal totalPengurangSetahun = biayaJabatan.add(iuranSetahun);
        BigDecimal penghasilanNetoSetahun = brutoSetahun.subtract(totalPengurangSetahun);

        res.setBrutoSetahunRes(brutoSetahun);
        res.setTotalPengurangSetahunRes(totalPengurangSetahun);
        res.setPenghasilanNetoSetahunRes(penghasilanNetoSetahun);
        res.setPph21TerutangSetahunRes(pph21TerutangSetahun);
        res.setTotalPph21JanuariNovemberRes(totalPph21JanuariNovember);
        res.setPph21DesemberRes(setDefaultZero(slipGaji.getPph21()));
    }

    //Menampilkan bruto sebelum ada tambahan tunjangan pajak (gross-up). Biasanya untuk laporan perbandingan.
    private BigDecimal hitungBrutoAwal(SlipGaji slipGaji) {
        return setDefaultZero(slipGaji.getGajiPokok())
                .add(setDefaultZero(slipGaji.getTunjanganJabatan()))
                .add(setDefaultZero(slipGaji.getBonus()))
                .add(setDefaultZero(slipGaji.getJkkPerusahaan()))
                .add(setDefaultZero(slipGaji.getJkmPerusahaan()))
                .add(setDefaultZero(slipGaji.getJpkPerusahaan()));
    }

    private BigDecimal hitungPph21Dipotong(SlipGaji slipGaji) {
        if ("PERUSAHAAN".equalsIgnoreCase(slipGaji.getPph21DitanggungSiapa())) {
            if ("GROSS_UP".equalsIgnoreCase(slipGaji.getMetodePph21())) { 
                return setDefaultZero(slipGaji.getGrossUpTambahan());  // Kasus Gross-Up: nilai yang "dipotong" adalah tunjangan pajaknya
            }
            return BigDecimal.ZERO; // Kasus NET (Perusahaan bayar): karyawan tidak dipotong
        }
        return setDefaultZero(slipGaji.getPph21()); // Kasus KARYAWAN: dipotong sebesar PPh21
    }

    private BigDecimal hitungPph21DitanggungPerusahaan(SlipGaji slipGaji) {
        if ("PERUSAHAAN".equalsIgnoreCase(slipGaji.getPph21DitanggungSiapa())) {
            return setDefaultZero(slipGaji.getPph21()); // Jika perusahaan tanggung, nilainya sebesar PPh21
        }
        return BigDecimal.ZERO;
    }

    private String buildRumusPerhitungan(SlipGaji slipGaji, DetailPph21 detailPph21) {
        if (Integer.valueOf(12).equals(slipGaji.getPeriodeGaji().getBulan())) {
            return "Desember: PPh21 setahun dengan tarif progresif - total PPh21 Januari sampai November";
        }
        return "Januari-November: PPh21 = bruto bulanan x tarif TER";
    }

    private BigDecimal hitungBiayaJabatan(BigDecimal penghasilanBrutoTahunan) {
        BigDecimal biayaJabatan = penghasilanBrutoTahunan
                .multiply(BigDecimal.valueOf(5))
                .divide(BigDecimal.valueOf(100), 0, RoundingMode.HALF_UP);
        BigDecimal batasMaksimum = BigDecimal.valueOf(6000000);
        return biayaJabatan.compareTo(batasMaksimum) > 0 ? batasMaksimum : biayaJabatan;
    }

    private BigDecimal setDefaultZero(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
    }

    private void validateKaryawanAccess(SlipGaji slipGaji) {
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
        if (credentials instanceof Integer userId && slipGaji.getKaryawan().getIdUser().equals(userId)) {
            return;
        }

        if (!slipGaji.getKaryawan().getEmail().equalsIgnoreCase(auth.getName())) {
            throw new AccessDeniedException("Karyawan hanya boleh mengakses detail PPh21 miliknya sendiri");
        }
    }
}
