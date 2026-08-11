package com.example.payroll_service.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.example.payroll_service.entity.DetailPph21;
import com.example.payroll_service.entity.Karyawan;
import com.example.payroll_service.entity.KomponenGaji;
import com.example.payroll_service.entity.PeriodeGaji;
import com.example.payroll_service.entity.Ptkp;
import com.example.payroll_service.entity.SlipGaji;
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
import com.example.payroll_service.service.Impl.PayrollServiceImpl;

@ExtendWith(MockitoExtension.class)
class PayrollServiceImplTest {
    @Mock
    KaryawanRepository karyawanRepository;
    @Mock
    KomponenGajiRepository komponenGajiRepository;
    @Mock
    PeriodeGajiRepository periodeGajiRepository;
    @Mock
    TarifTerRepository tarifTerRepository;
    @Mock
    TarifProgresifRepository tarifProgresifRepository;
    @Mock
    SlipGajiRepository slipGajiRepository;
    @Mock
    DetailPph21Repository detailPph21Repository;

    @InjectMocks
    PayrollServiceImpl payrollService;

    @Test
    void generatePayrollJanuariGrossMenggunakanTarifTer() throws Exception {
        PayrollReq request = new PayrollReq(1, 1);
        Karyawan karyawan = buildKaryawan();
        PeriodeGaji periode = new PeriodeGaji(1, 1, 2026, "OPEN");
        KomponenGaji komponen = buildKomponen("GROSS");
        TarifTer tarifTer = buildTarifTer(5F);

        when(karyawanRepository.findById(1)).thenReturn(Optional.of(karyawan));
        when(periodeGajiRepository.findById(1)).thenReturn(Optional.of(periode));
        when(komponenGajiRepository.findByKaryawanId(1)).thenReturn(Optional.of(komponen));
        when(slipGajiRepository.existsByPeriodeGajiIdAndKaryawanId(1, 1)).thenReturn(false);
        when(tarifTerRepository.findByKategoriAndPenghasilanMinLessThanEqualAndPenghasilanMaxGreaterThanEqual(
                "A", new BigDecimal("10000000"), new BigDecimal("10000000")))
                .thenReturn(Optional.of(tarifTer));
        when(slipGajiRepository.saveAndFlush(any(SlipGaji.class))).thenAnswer(invocation -> {
            SlipGaji slipGaji = invocation.getArgument(0);
            slipGaji.setId(10);
            return slipGaji;
        });
        when(detailPph21Repository.saveAndFlush(any(DetailPph21.class))).thenAnswer(invocation -> {
            DetailPph21 detailPph21 = invocation.getArgument(0);
            detailPph21.setId(20);
            return detailPph21;
        });

        PayrollRes result = payrollService.generatePayroll(request);

        assertEquals(new BigDecimal("10000000"), result.getGajiBrutoRes());
        assertEquals(new BigDecimal("5.0"), result.getTarifPph21Res());
        assertEquals(new BigDecimal("500000"), result.getPph21Res());
        assertEquals(new BigDecimal("9500000"), result.getTakeHomePayRes());
        assertEquals("TER", result.getJenisPerhitunganRes());
    }

    @Test
    void generatePayrollJanuariTanpaNpwpMenggunakanTarifTerSeratusDuaPuluhPersen() throws Exception {
        PayrollReq request = new PayrollReq(1, 1);
        Karyawan karyawan = buildKaryawan();
        karyawan.setPunyaNpwp(false);
        karyawan.setNpwp(null);
        PeriodeGaji periode = new PeriodeGaji(1, 1, 2026, "OPEN");
        KomponenGaji komponen = buildKomponen("GROSS");
        TarifTer tarifTer = buildTarifTer(5F);

        when(karyawanRepository.findById(1)).thenReturn(Optional.of(karyawan));
        when(periodeGajiRepository.findById(1)).thenReturn(Optional.of(periode));
        when(komponenGajiRepository.findByKaryawanId(1)).thenReturn(Optional.of(komponen));
        when(slipGajiRepository.existsByPeriodeGajiIdAndKaryawanId(1, 1)).thenReturn(false);
        when(tarifTerRepository.findByKategoriAndPenghasilanMinLessThanEqualAndPenghasilanMaxGreaterThanEqual(
                "A", new BigDecimal("10000000"), new BigDecimal("10000000")))
                .thenReturn(Optional.of(tarifTer));
        when(slipGajiRepository.saveAndFlush(any(SlipGaji.class))).thenAnswer(invocation -> {
            SlipGaji slipGaji = invocation.getArgument(0);
            slipGaji.setId(10);
            return slipGaji;
        });
        when(detailPph21Repository.saveAndFlush(any(DetailPph21.class))).thenAnswer(invocation -> {
            DetailPph21 detailPph21 = invocation.getArgument(0);
            detailPph21.setId(20);
            return detailPph21;
        });

        PayrollRes result = payrollService.generatePayroll(request);

        assertEquals(new BigDecimal("6.00"), result.getTarifPph21Res());
        assertEquals(new BigDecimal("600000"), result.getPph21Res());
        assertEquals(new BigDecimal("9400000"), result.getTakeHomePayRes());
    }

    @Test
    void generatePayrollJanuariNetPph21DitanggungPerusahaan() throws Exception {
        PayrollReq request = new PayrollReq(1, 1);
        Karyawan karyawan = buildKaryawan();
        PeriodeGaji periode = new PeriodeGaji(1, 1, 2026, "OPEN");
        KomponenGaji komponen = buildKomponen("NET");
        TarifTer tarifTer = buildTarifTer(5F);

        when(karyawanRepository.findById(1)).thenReturn(Optional.of(karyawan));
        when(periodeGajiRepository.findById(1)).thenReturn(Optional.of(periode));
        when(komponenGajiRepository.findByKaryawanId(1)).thenReturn(Optional.of(komponen));
        when(slipGajiRepository.existsByPeriodeGajiIdAndKaryawanId(1, 1)).thenReturn(false);
        when(tarifTerRepository.findByKategoriAndPenghasilanMinLessThanEqualAndPenghasilanMaxGreaterThanEqual(
                "A", new BigDecimal("10000000"), new BigDecimal("10000000")))
                .thenReturn(Optional.of(tarifTer));
        when(slipGajiRepository.saveAndFlush(any(SlipGaji.class))).thenAnswer(invocation -> {
            SlipGaji slipGaji = invocation.getArgument(0);
            slipGaji.setId(10);
            return slipGaji;
        });
        when(detailPph21Repository.saveAndFlush(any(DetailPph21.class))).thenAnswer(invocation -> {
            DetailPph21 detailPph21 = invocation.getArgument(0);
            detailPph21.setId(20);
            return detailPph21;
        });

        PayrollRes result = payrollService.generatePayroll(request);

        assertEquals(new BigDecimal("500000"), result.getPph21Res());
        assertEquals(new BigDecimal("10000000"), result.getTakeHomePayRes());
        assertEquals(new BigDecimal("10500000"), result.getTotalBebanPerusahaanRes());
    }

    @Test
    void generatePayrollJanuariGrossUpMenghitungTunjanganPajakIteratif() throws Exception {
        PayrollReq request = new PayrollReq(1, 1);
        Karyawan karyawan = buildKaryawan();
        PeriodeGaji periode = new PeriodeGaji(1, 1, 2026, "OPEN");
        KomponenGaji komponen = buildKomponen("GROSS_UP");
        TarifTer tarifTer = buildTarifTer(5F);

        when(karyawanRepository.findById(1)).thenReturn(Optional.of(karyawan));
        when(periodeGajiRepository.findById(1)).thenReturn(Optional.of(periode));
        when(komponenGajiRepository.findByKaryawanId(1)).thenReturn(Optional.of(komponen));
        when(slipGajiRepository.existsByPeriodeGajiIdAndKaryawanId(1, 1)).thenReturn(false);
        when(tarifTerRepository.findByKategoriAndPenghasilanMinLessThanEqualAndPenghasilanMaxGreaterThanEqual(
                eq("A"), any(BigDecimal.class), any(BigDecimal.class)))
                .thenReturn(Optional.of(tarifTer));
        when(slipGajiRepository.saveAndFlush(any(SlipGaji.class))).thenAnswer(invocation -> {
            SlipGaji slipGaji = invocation.getArgument(0);
            slipGaji.setId(10);
            return slipGaji;
        });
        when(detailPph21Repository.saveAndFlush(any(DetailPph21.class))).thenAnswer(invocation -> {
            DetailPph21 detailPph21 = invocation.getArgument(0);
            detailPph21.setId(20);
            return detailPph21;
        });

        PayrollRes result = payrollService.generatePayroll(request);

        assertEquals(new BigDecimal("10526316"), result.getGajiBrutoRes());
        assertEquals(new BigDecimal("526316"), result.getPph21Res());
        assertEquals(new BigDecimal("10000000"), result.getTakeHomePayRes());
        assertEquals(new BigDecimal("10526316"), result.getTotalBebanPerusahaanRes());
    }

    private Karyawan buildKaryawan() {
        Ptkp ptkp = new Ptkp();
        ptkp.setId(1);
        ptkp.setKodePtkp("TK/0");
        ptkp.setKategoriPtkp("A");
        ptkp.setNominalPtkp(new BigDecimal("54000000"));

        Karyawan karyawan = new Karyawan();
        karyawan.setId(1);
        karyawan.setIdUser(3);
        karyawan.setPtkp(ptkp);
        karyawan.setNip("EMP001");
        karyawan.setNama("Budi Santoso");
        karyawan.setEmail("budi@payslippro.com");
        karyawan.setNpwp("1234567890123456");
        karyawan.setPunyaNpwp(true);
        karyawan.setJabatan("Staff");
        karyawan.setIsActive(true);
        return karyawan;
    }

    private KomponenGaji buildKomponen(String metodePph21) {
        KomponenGaji komponen = new KomponenGaji();
        komponen.setKaryawan(buildKaryawan());
        komponen.setGajiPokok(new BigDecimal("10000000"));
        komponen.setTunjangan(BigDecimal.ZERO);
        komponen.setBonus(BigDecimal.ZERO);
        komponen.setJkkPerusahaan(BigDecimal.ZERO);
        komponen.setJkmPerusahaan(BigDecimal.ZERO);
        komponen.setJpkPerusahaan(BigDecimal.ZERO);
        komponen.setJhtKaryawan(BigDecimal.ZERO);
        komponen.setJpKaryawan(BigDecimal.ZERO);
        komponen.setIuranPensiun(BigDecimal.ZERO);
        komponen.setMetodePph21(metodePph21);
        return komponen;
    }

    private TarifTer buildTarifTer(Float tarif) {
        TarifTer tarifTer = new TarifTer();
        tarifTer.setId(1);
        tarifTer.setKategori("A");
        tarifTer.setPenghasilanMin(BigDecimal.ZERO);
        tarifTer.setPenghasilanMax(new BigDecimal("999999999"));
        tarifTer.setTarif(tarif);
        tarifTer.setIsActive(true);
        return tarifTer;
    }
}
