package com.example.payroll_service.service.Impl;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.payroll_service.entity.DetailPph21;
import com.example.payroll_service.entity.Karyawan;
import com.example.payroll_service.entity.KomponenGaji;
import com.example.payroll_service.entity.PeriodeGaji;
import com.example.payroll_service.entity.SlipGaji;
import com.example.payroll_service.entity.TarifProgresif;
import com.example.payroll_service.entity.TarifTer;
import com.example.payroll_service.payload.req.PayrollReq;
import com.example.payroll_service.payload.res.PayrollRes;
import com.example.payroll_service.repository.DetailPph21Repository;
import com.example.payroll_service.repository.KaryawanRepository;
import com.example.payroll_service.repository.KomponenGajiRepository;
import com.example.payroll_service.repository.PeriodeGajiRepository;
import com.example.payroll_service.repository.SlipGajiRepository;
import com.example.payroll_service.repository.TarifProgresifRepository;
import com.example.payroll_service.repository.TarifTerRepository;
import com.example.payroll_service.service.PayrollService;

/*Kegunaan: Memproses perhitungan gaji + pajak untuk 1 karyawan dalam 1 periode. */
@Service
public class PayrollServiceImpl implements PayrollService {
    @Autowired
    KaryawanRepository karyawanRepository;
    @Autowired
    KomponenGajiRepository komponenGajiRepository;
    @Autowired
    PeriodeGajiRepository periodeGajiRepository;
    @Autowired
    TarifTerRepository tarifTerRepository;
    @Autowired
    TarifProgresifRepository tarifProgresifRepository;
    @Autowired
    SlipGajiRepository slipGajiRepository;
    @Autowired
    DetailPph21Repository detailPph21Repository;

    private static final int MAX_GROSS_UP_ITERATIONS = 20;
    private static final BigDecimal GROSS_UP_TOLERANCE = BigDecimal.ONE;
    private static final BigDecimal TANPA_NPWP_MULTIPLIER = BigDecimal.valueOf(1.2);

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PayrollRes generatePayroll(PayrollReq payload) throws Exception {
        try {
            Karyawan karyawan = karyawanRepository.findById(payload.getKaryawanIdReq()).orElse(null);
            if (karyawan == null) {
                throw new Exception("Data karyawan tidak ditemukan");
            }

            PeriodeGaji periodeGaji = periodeGajiRepository.findById(payload.getPeriodeIdReq()).orElse(null);
            if (periodeGaji == null) {
                throw new Exception("Data periode gaji tidak ditemukan");
            }

            KomponenGaji komponenGaji = komponenGajiRepository
                    .findByKaryawanId(payload.getKaryawanIdReq())
                    .orElse(null);
            if (komponenGaji == null) {
                throw new Exception("Data komponen gaji karyawan tidak ditemukan");
            }

            //cegah duplikasi slip
            if (slipGajiRepository.existsByPeriodeGajiIdAndKaryawanId(payload.getPeriodeIdReq(),payload.getKaryawanIdReq())) {
                throw new Exception("Slip gaji karyawan pada periode ini sudah tersedia");
            }

            BigDecimal gajiPokok = setDefaultZero(komponenGaji.getGajiPokok());
            BigDecimal tunjangan = setDefaultZero(komponenGaji.getTunjangan());
            BigDecimal bonus = setDefaultZero(komponenGaji.getBonus());

            BigDecimal jkkPerusahaan = setDefaultZero(komponenGaji.getJkkPerusahaan());
            BigDecimal jkmPerusahaan = setDefaultZero(komponenGaji.getJkmPerusahaan());
            BigDecimal jpkPerusahaan = setDefaultZero(komponenGaji.getJpkPerusahaan());

            BigDecimal jhtKaryawan = setDefaultZero(komponenGaji.getJhtKaryawan());
            BigDecimal jpKaryawan = setDefaultZero(komponenGaji.getJpKaryawan());
            BigDecimal iuranPensiun = setDefaultZero(komponenGaji.getIuranPensiun());

            BigDecimal penghasilanTunai = gajiPokok
                    .add(tunjangan)
                    .add(bonus);

            //Hitung gaji bruto = gaji pokok + tunjangan + bonus + BPJS (JKK+JKM+JPK)
            BigDecimal gajiBruto = penghasilanTunai
                    .add(jkkPerusahaan)
                    .add(jkmPerusahaan)
                    .add(jpkPerusahaan);

            // 5. Hitung pengurang pajak = JHT + JP + iuran pensiun
            BigDecimal pengurangPajak = jhtKaryawan
                    .add(jpKaryawan)
                    .add(iuranPensiun);

            BigDecimal ptkp = karyawan.getPtkp().getNominalPtkp();
            String kategoriTer = karyawan.getPtkp().getKategoriTer();
            boolean punyaNpwp = resolvePunyaNpwp(karyawan);
            Integer bulan = periodeGaji.getBulan();
            if (bulan == null || bulan < 1 || bulan > 12) {
                throw new Exception("Bulan periode gaji tidak valid");
            }

            Pph21Calculation calculation = hitungPph21ByPeriode(gajiBruto, pengurangPajak, ptkp, kategoriTer, bulan,
                    periodeGaji.getTahun(), karyawan.getId(), punyaNpwp);

            BigDecimal penghasilanNeto = calculation.penghasilanNeto();
            BigDecimal pkp = calculation.pkp();
            String jenisPerhitungan = calculation.jenisPerhitungan();
            String skemaPph21 = calculation.skemaPph21();
            BigDecimal tarifPph21 = calculation.tarifPph21();
            BigDecimal pph21 = calculation.pph21();

            String metodePph21 = komponenGaji.getMetodePph21();
            BigDecimal grossUpTambahan = BigDecimal.ZERO;
            BigDecimal takeHomePay;
            BigDecimal totalBebanPerusahaan;
            String pph21DitanggungSiapa;

            if ("NET".equalsIgnoreCase(metodePph21)) { //PPh21 ditanggung perusahaan, THP = penghasilan tunai - pengurang
                pph21DitanggungSiapa = "PERUSAHAAN";
                takeHomePay = penghasilanTunai.subtract(pengurangPajak);
                totalBebanPerusahaan = penghasilanTunai
                        .add(jkkPerusahaan)
                        .add(jkmPerusahaan)
                        .add(jpkPerusahaan)
                        .add(pph21);
            } else if ("GROSS_UP".equalsIgnoreCase(metodePph21)) { //Cari tunjangan pajak, THP = tunai + grossup - pengurang - pph21  
                GrossUpCalculation grossUpCalculation = hitungGrossUpTambahan(gajiBruto, pengurangPajak, ptkp,
                        kategoriTer, bulan, periodeGaji.getTahun(), karyawan.getId(), punyaNpwp);

                calculation = grossUpCalculation.pph21Calculation();
                grossUpTambahan = grossUpCalculation.tunjanganPajak();
                gajiBruto = calculation.gajiBruto();
                penghasilanNeto = calculation.penghasilanNeto();
                pkp = calculation.pkp();
                jenisPerhitungan = calculation.jenisPerhitungan();
                skemaPph21 = calculation.skemaPph21();
                tarifPph21 = calculation.tarifPph21();
                pph21 = calculation.pph21();

                pph21DitanggungSiapa = "GROSS_UP";
                takeHomePay = penghasilanTunai
                        .add(grossUpTambahan)
                        .subtract(pengurangPajak)
                        .subtract(pph21);
                totalBebanPerusahaan = penghasilanTunai
                        .add(grossUpTambahan)
                        .add(jkkPerusahaan)
                        .add(jkmPerusahaan)
                        .add(jpkPerusahaan);
            } else {
                pph21DitanggungSiapa = "KARYAWAN"; //PPh21 dipotong dari gaji, THP = tunai - pengurang - pph21
                takeHomePay = penghasilanTunai
                        .subtract(pengurangPajak)
                        .subtract(pph21);
                totalBebanPerusahaan = penghasilanTunai
                        .add(jkkPerusahaan)
                        .add(jkmPerusahaan)
                        .add(jpkPerusahaan);
            }

            SlipGaji slipGaji = new SlipGaji();
            slipGaji.setPeriodeGaji(periodeGaji);
            slipGaji.setKaryawan(karyawan);
            slipGaji.setGajiPokok(gajiPokok);
            slipGaji.setTunjanganJabatan(tunjangan);
            slipGaji.setBonus(bonus);
            slipGaji.setJkkPerusahaan(jkkPerusahaan);
            slipGaji.setJkmPerusahaan(jkmPerusahaan);
            slipGaji.setJpkPerusahaan(jpkPerusahaan);
            slipGaji.setJhtKaryawan(jhtKaryawan);
            slipGaji.setJpKaryawan(jpKaryawan);
            slipGaji.setIuranPensiun(iuranPensiun);
            slipGaji.setGajiBruto(gajiBruto);
            slipGaji.setPengurangPajak(pengurangPajak);
            slipGaji.setPenghasilanNeto(penghasilanNeto);
            slipGaji.setMetodePph21(metodePph21);
            slipGaji.setSkemaPph21(skemaPph21);
            slipGaji.setKategoriTer(kategoriTer);
            slipGaji.setTarifPph21(tarifPph21);
            slipGaji.setPph21(pph21);
            slipGaji.setPph21DitanggungSiapa(pph21DitanggungSiapa);
            slipGaji.setGrossUpTambahan(grossUpTambahan);
            slipGaji.setTakeHomePay(takeHomePay);
            slipGaji.setTotalBebanPerusahaan(totalBebanPerusahaan);
            slipGaji.setPdfPath(null);
            slipGaji.setStatusKirimEmail(false);
            slipGaji.setCreatedAt(LocalDateTime.now());

            SlipGaji savedSlipGaji = slipGajiRepository.saveAndFlush(slipGaji);

            DetailPph21 detailPph21 = new DetailPph21();
            detailPph21.setSlipGaji(savedSlipGaji);
            detailPph21.setJenisPerhitungan(jenisPerhitungan);
            detailPph21.setKategoriTer(kategoriTer);
            detailPph21.setTarif(tarifPph21);
            detailPph21.setPenghasilanBruto(gajiBruto);
            detailPph21.setPenghasilanNeto(penghasilanNeto);
            detailPph21.setPtkp(ptkp);
            detailPph21.setPkp(pkp);
            detailPph21.setPph21(pph21);

            DetailPph21 savedDetailPph21 = detailPph21Repository.saveAndFlush(detailPph21);
            if (savedDetailPph21.getId() == null) {
                throw new Exception("Detail PPh21 gagal disimpan");
            }

            PayrollRes res = new PayrollRes();
            res.setSlipGajiIdRes(savedSlipGaji.getId());
            res.setKaryawanIdRes(karyawan.getId());
            res.setNamaKaryawanRes(karyawan.getNama());
            res.setNipRes(karyawan.getNip());
            res.setPeriodeIdRes(periodeGaji.getId());
            res.setBulanRes(periodeGaji.getBulan());
            res.setTahunRes(periodeGaji.getTahun());
            res.setGajiPokokRes(gajiPokok);
            res.setTunjanganRes(tunjangan);
            res.setBonusRes(bonus);
            res.setGajiBrutoRes(gajiBruto);
            res.setPengurangPajakRes(pengurangPajak);
            res.setPenghasilanNetoRes(penghasilanNeto);
            res.setKategoriTerRes(kategoriTer);
            res.setJenisPerhitunganRes(jenisPerhitungan);
            res.setTarifPph21Res(tarifPph21);
            res.setPtkpRes(ptkp);
            res.setPkpRes(pkp);
            res.setPph21Res(pph21);
            res.setTakeHomePayRes(takeHomePay);
            res.setTotalBebanPerusahaanRes(totalBebanPerusahaan);

            return res;
        } catch (Exception e) {
            throw new Exception("Gagal generate payroll: " + e.getMessage(), e);
        }
    }

    private BigDecimal setDefaultZero(BigDecimal value) {
        if (value == null) {
            return BigDecimal.ZERO;
        }

        return value;
    }

    //Menentukan PPh21 dengan 2 skema berbeda
    private Pph21Calculation hitungPph21ByPeriode(
            BigDecimal gajiBruto,
            BigDecimal pengurangPajak,
            BigDecimal ptkp,
            String kategoriTer,
            Integer bulan,
            Integer tahun,
            Integer karyawanId,
            boolean punyaNpwp) throws Exception {
        BigDecimal penghasilanNeto = gajiBruto.subtract(pengurangPajak);
        BigDecimal pkp;
        BigDecimal tarifPph21;
        BigDecimal pph21;
        String jenisPerhitungan;
        String skemaPph21;

        if (bulan == 12) {
            validasiSlipJanuariNovember(karyawanId, tahun);

            BigDecimal penghasilanBrutoTahunan = gajiBruto.multiply(BigDecimal.valueOf(12)); //gaji bruto x 12
            BigDecimal biayaJabatan = hitungBiayaJabatan(penghasilanBrutoTahunan); //5% x bruto (max 6jt)
            BigDecimal iuranSetahun = pengurangPajak.multiply(BigDecimal.valueOf(12));
            BigDecimal totalPengurangTahunan = biayaJabatan.add(iuranSetahun);
            BigDecimal penghasilanNetoTahunanDesember = penghasilanBrutoTahunan.subtract(totalPengurangTahunan);

            pkp = bulatkanPkp(penghasilanNetoTahunanDesember.subtract(ptkp));  //pkp = (bruto setahun - biaya jabatan - iuran setahun) - ptkp

            BigDecimal pph21Tahunan = hitungPph21Progresif(pkp); //pake tarif berlapis
            if (!punyaNpwp) {
                pph21Tahunan = pph21Tahunan.multiply(TANPA_NPWP_MULTIPLIER);
            }
            BigDecimal totalPph21JanuariNovember = hitungTotalPph21JanuariNovember(karyawanId, tahun);

            pph21 = pph21Tahunan.subtract(totalPph21JanuariNovember).setScale(0, RoundingMode.HALF_UP); //PPh21 Desember = PPh21 setahun - total PPh21 Jan-Nov
            tarifPph21 = BigDecimal.ZERO; //di-set 0 (karena menggunakan tarif progresif)
            jenisPerhitungan = "PROGRESIF";
            skemaPph21 = "PROGRESIF";
        } else {
            BigDecimal penghasilanNetoTahunan = penghasilanNeto.multiply(BigDecimal.valueOf(12));
            pkp = penghasilanNetoTahunan.subtract(ptkp);
            if (pkp.compareTo(BigDecimal.ZERO) < 0) {
                pkp = BigDecimal.ZERO;
            }

            // Cari tarif TER dari DB berdasarkan kategori & range gaji bruto
            TarifTer tarifTer = tarifTerRepository
                    .findByKategoriAndPenghasilanMinLessThanEqualAndPenghasilanMaxGreaterThanEqual(
                            kategoriTer,
                            gajiBruto,
                            gajiBruto)
                    .orElse(null);

            if (tarifTer == null) {
                throw new Exception("Tarif TER tidak ditemukan");
            }

            tarifPph21 = BigDecimal.valueOf(tarifTer.getTarif());
            if (!punyaNpwp) {
                tarifPph21 = tarifPph21.multiply(TANPA_NPWP_MULTIPLIER);
            }
            pph21 = gajiBruto
                    .multiply(tarifPph21)
                    .divide(BigDecimal.valueOf(100))
                    .setScale(0, RoundingMode.HALF_UP);
            jenisPerhitungan = "TER";
            skemaPph21 = "TER";
        }

        return new Pph21Calculation(gajiBruto, penghasilanNeto, pkp, tarifPph21, pph21, jenisPerhitungan, skemaPph21);
    }

    //Kegunaan: Iterasi mencari tunjangan pajak (gross-up) agar PPh21 ≈ tunjangan pajak.
    private GrossUpCalculation hitungGrossUpTambahan(
            BigDecimal brutoAwal,
            BigDecimal pengurangPajak,
            BigDecimal ptkp,
            String kategoriTer,
            Integer bulan,
            Integer tahun,
            Integer karyawanId,
            boolean punyaNpwp) throws Exception {
        BigDecimal tunjanganPajak = BigDecimal.ZERO;
        Pph21Calculation calculation = null;

        for (int i = 0; i < MAX_GROSS_UP_ITERATIONS; i++) { //20 kali
            BigDecimal brutoBaru = brutoAwal.add(tunjanganPajak);
            calculation = hitungPph21ByPeriode(brutoBaru, pengurangPajak, ptkp, kategoriTer, bulan, tahun, karyawanId,
                    punyaNpwp);

            BigDecimal pph21Baru = calculation.pph21();
            BigDecimal selisih = pph21Baru.subtract(tunjanganPajak).abs();
            tunjanganPajak = pph21Baru;

            if (selisih.compareTo(GROSS_UP_TOLERANCE) <= 0) { //rp 1
                calculation = hitungPph21ByPeriode(brutoAwal.add(tunjanganPajak), pengurangPajak, ptkp, kategoriTer,
                        bulan, tahun, karyawanId, punyaNpwp);
                return new GrossUpCalculation(tunjanganPajak, calculation);
            }
        }

        calculation = hitungPph21ByPeriode(brutoAwal.add(tunjanganPajak), pengurangPajak, ptkp, kategoriTer, bulan,
                tahun, karyawanId, punyaNpwp);
        return new GrossUpCalculation(tunjanganPajak, calculation);
    }

    private BigDecimal hitungBiayaJabatan(BigDecimal penghasilanBrutoTahunan) {
        BigDecimal biayaJabatan = penghasilanBrutoTahunan
                .multiply(BigDecimal.valueOf(5))
                .divide(BigDecimal.valueOf(100), 0, RoundingMode.HALF_UP);
        BigDecimal batasMaksimum = BigDecimal.valueOf(6000000);

        if (biayaJabatan.compareTo(batasMaksimum) > 0) {
            return batasMaksimum;
        }

        return biayaJabatan;
    }

    private BigDecimal bulatkanPkp(BigDecimal pkp) {
        if (pkp.compareTo(BigDecimal.ZERO) < 0) {
            return BigDecimal.ZERO;
        }

        return pkp.divide(BigDecimal.valueOf(1000), 0, RoundingMode.DOWN)
                .multiply(BigDecimal.valueOf(1000));
    }

    //Mengambil semua slip gaji karyawan untuk tahun tersebut, hanya bulan 1–11
    private BigDecimal hitungTotalPph21JanuariNovember(Integer karyawanId, Integer tahun) {
        List<SlipGaji> listSlipGaji = slipGajiRepository.findByKaryawanId(karyawanId);
        BigDecimal total = BigDecimal.ZERO;

        for (SlipGaji slipGaji : listSlipGaji) {
            if (slipGaji.getPeriodeGaji() != null
                    && slipGaji.getPeriodeGaji().getTahun().equals(tahun)
                    && slipGaji.getPeriodeGaji().getBulan() >= 1
                    && slipGaji.getPeriodeGaji().getBulan() <= 11) {
                total = total.add(setDefaultZero(slipGaji.getPph21()));
            }
        }

        return total;
    }

    private void validasiSlipJanuariNovember(Integer karyawanId, Integer tahun) throws Exception {
        List<SlipGaji> listSlipGaji = slipGajiRepository.findByKaryawanId(karyawanId);
        boolean[] bulanSudahAda = new boolean[12];

        for (SlipGaji slipGaji : listSlipGaji) {
            if (slipGaji.getPeriodeGaji() != null
                    && slipGaji.getPeriodeGaji().getTahun().equals(tahun)
                    && slipGaji.getPeriodeGaji().getBulan() >= 1
                    && slipGaji.getPeriodeGaji().getBulan() <= 11) {
                bulanSudahAda[slipGaji.getPeriodeGaji().getBulan()] = true;
            }
        }

        for (int bulan = 1; bulan <= 11; bulan++) {
            if (!bulanSudahAda[bulan]) {
                throw new Exception("Slip gaji bulan 1 sampai 11 harus lengkap sebelum generate bulan Desember");
            }
        }
    }

    //Kegunaan: Hitung PPh21 dengan tarif progresif berlapis (UU PPh).
    private BigDecimal hitungPph21Progresif(BigDecimal pkp) throws Exception {
        List<TarifProgresif> listTarif = tarifProgresifRepository.findByIsActiveTrueOrderByPkpMinAsc();
        if (listTarif.isEmpty()) {
            throw new Exception("Tarif progresif tidak ditemukan");
        }

        BigDecimal totalPph = BigDecimal.ZERO;
        BigDecimal batasBawahLapisan = BigDecimal.ZERO;

        for (TarifProgresif tarif : listTarif) {
            BigDecimal max = tarif.getPkpMax();

            if (pkp.compareTo(batasBawahLapisan) > 0) {
                BigDecimal lapisan;

                if (max == null || pkp.compareTo(max) < 0) {
                    lapisan = pkp.subtract(batasBawahLapisan);
                } else {
                    lapisan = max.subtract(batasBawahLapisan);
                }

                if (lapisan.compareTo(BigDecimal.ZERO) > 0) {
                    BigDecimal tarifPersen = BigDecimal.valueOf(tarif.getTarifPersen())
                            .divide(BigDecimal.valueOf(100));

                    totalPph = totalPph.add(lapisan.multiply(tarifPersen));
                }
            }

            if (max != null) {
                batasBawahLapisan = max;
            }
        }

        return totalPph.setScale(0, RoundingMode.HALF_UP);
    }

    private boolean resolvePunyaNpwp(Karyawan karyawan) {
        return karyawan.getPunyaNpwp() == null || Boolean.TRUE.equals(karyawan.getPunyaNpwp());
    }

    private record Pph21Calculation(
            BigDecimal gajiBruto,
            BigDecimal penghasilanNeto,
            BigDecimal pkp,
            BigDecimal tarifPph21,
            BigDecimal pph21,
            String jenisPerhitungan,
            String skemaPph21) {
    }

    private record GrossUpCalculation(
            BigDecimal tunjanganPajak,
            Pph21Calculation pph21Calculation) {
    }

}
