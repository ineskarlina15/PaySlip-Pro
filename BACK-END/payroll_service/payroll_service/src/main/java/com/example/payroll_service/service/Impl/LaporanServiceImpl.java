package com.example.payroll_service.service.Impl;

import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import org.apache.poi.ss.usermodel.BorderStyle;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.FillPatternType;
import org.apache.poi.ss.usermodel.Font;
import org.apache.poi.ss.usermodel.HorizontalAlignment;
import org.apache.poi.ss.usermodel.IndexedColors;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.VerticalAlignment;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.ss.util.CellRangeAddress;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.example.payroll_service.entity.Karyawan;
import com.example.payroll_service.entity.PeriodeGaji;
import com.example.payroll_service.entity.SlipGaji;
import com.example.payroll_service.payload.res.BuktiPotong1721A1Res;
import com.example.payroll_service.payload.res.LaporanPenggajianRes;
import com.example.payroll_service.payload.res.RekapPph21BulananRes;
import com.example.payroll_service.repository.KaryawanRepository;
import com.example.payroll_service.repository.PeriodeGajiRepository;
import com.example.payroll_service.repository.SlipGajiRepository;
import com.example.payroll_service.service.LaporanService;
import com.example.payroll_service.utility.SimplePdfUtil;

@Service
public class LaporanServiceImpl implements LaporanService {
    private final SlipGajiRepository slipGajiRepository;
    private final PeriodeGajiRepository periodeGajiRepository;
    private final KaryawanRepository karyawanRepository;

    public LaporanServiceImpl(
            SlipGajiRepository slipGajiRepository,
            PeriodeGajiRepository periodeGajiRepository,
            KaryawanRepository karyawanRepository
    ) {
        this.slipGajiRepository = slipGajiRepository;
        this.periodeGajiRepository = periodeGajiRepository;
        this.karyawanRepository = karyawanRepository;
    }

    //Laporan payroll 1 periode: total gaji, tunjangan, bonus, bruto, BPJS, PPh21, THP, beban perusahaan
    @Override
    public LaporanPenggajianRes getLaporanPenggajian(Integer periodeId) throws Exception {
        return getLaporanPenggajian(periodeId, null);
    }

    @Override
    public LaporanPenggajianRes getLaporanPenggajian(Integer periodeId, String keyword) throws Exception {
        try {
            PeriodeGaji periodeGaji = getPeriode(periodeId);
            List<SlipGaji> listSlipGaji = getSlipByPeriode(periodeId, keyword);

            LaporanPenggajianRes res = new LaporanPenggajianRes();
            res.setPeriodeId(periodeGaji.getId());
            res.setBulan(periodeGaji.getBulan());
            res.setTahun(periodeGaji.getTahun());
            res.setTotalKaryawan(listSlipGaji.size());
            res.setTotalGajiPokok(BigDecimal.ZERO);
            res.setTotalTunjangan(BigDecimal.ZERO);
            res.setTotalBonus(BigDecimal.ZERO);
            res.setTotalPenghasilanBruto(BigDecimal.ZERO);
            res.setTotalBpjsKesehatan(BigDecimal.ZERO);
            res.setTotalBpjsKetenagakerjaan(BigDecimal.ZERO);
            res.setTotalPph21(BigDecimal.ZERO);
            res.setTotalTakeHomePay(BigDecimal.ZERO);
            res.setTotalBebanPerusahaan(BigDecimal.ZERO);

            List<LaporanPenggajianRes.Detail> details = new ArrayList<>();
            int no = 1;
            for (SlipGaji slipGaji : listSlipGaji) {
                BigDecimal tunjangan = setDefaultZero(slipGaji.getTunjanganJabatan());
                BigDecimal bpjsKesehatan = setDefaultZero(slipGaji.getJpkPerusahaan());
                BigDecimal bpjsKetenagakerjaan = setDefaultZero(slipGaji.getJkkPerusahaan())
                        .add(setDefaultZero(slipGaji.getJkmPerusahaan()));
                BigDecimal totalPotongan = setDefaultZero(slipGaji.getPengurangPajak())
                        .add(setDefaultZero(slipGaji.getPph21()));

                LaporanPenggajianRes.Detail detail = new LaporanPenggajianRes.Detail();
                detail.setNo(no++);
                detail.setNip(slipGaji.getKaryawan().getNip());
                detail.setNamaKaryawan(slipGaji.getKaryawan().getNama());
                detail.setJabatan(slipGaji.getKaryawan().getJabatan());
                detail.setStatusPtkp(slipGaji.getKaryawan().getPtkp().getKodePtkp());
                detail.setMetodePajak(slipGaji.getMetodePph21());
                detail.setGajiPokok(setDefaultZero(slipGaji.getGajiPokok()));
                detail.setTotalTunjangan(tunjangan);
                detail.setBonus(setDefaultZero(slipGaji.getBonus()));
                detail.setBruto(setDefaultZero(slipGaji.getGajiBruto()));
                detail.setTotalPotongan(totalPotongan);
                detail.setPph21(setDefaultZero(slipGaji.getPph21()));
                detail.setTakeHomePay(setDefaultZero(slipGaji.getTakeHomePay()));
                details.add(detail);

                res.setTotalGajiPokok(res.getTotalGajiPokok().add(detail.getGajiPokok()));
                res.setTotalTunjangan(res.getTotalTunjangan().add(tunjangan));
                res.setTotalBonus(res.getTotalBonus().add(detail.getBonus()));
                res.setTotalPenghasilanBruto(res.getTotalPenghasilanBruto().add(detail.getBruto()));
                res.setTotalBpjsKesehatan(res.getTotalBpjsKesehatan().add(bpjsKesehatan));
                res.setTotalBpjsKetenagakerjaan(res.getTotalBpjsKetenagakerjaan().add(bpjsKetenagakerjaan));
                res.setTotalPph21(res.getTotalPph21().add(detail.getPph21()));
                res.setTotalTakeHomePay(res.getTotalTakeHomePay().add(detail.getTakeHomePay()));
                res.setTotalBebanPerusahaan(res.getTotalBebanPerusahaan().add(setDefaultZero(slipGaji.getTotalBebanPerusahaan())));
            }

            res.setDetail(details);
            return res;
        } catch (Exception e) {
            throw new Exception(e.getMessage());
        }
    }

    //Export ke Excel (styling: title, header biru, Rp format, auto filter, freeze pane)/pdf
    @Override
    public byte[] exportLaporanPenggajianExcel(Integer periodeId) throws Exception {
        LaporanPenggajianRes laporan = getLaporanPenggajian(periodeId);
        try (Workbook workbook = new XSSFWorkbook();
                ByteArrayOutputStream outputStream = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet("Laporan Penggajian");
            String[] headers = {"No", "NIP", "Nama", "Jabatan", "PTKP", "Metode Pajak",
                    "Gaji Pokok", "Tunjangan", "Bonus", "Bruto", "Total Potongan", "PPh21", "Take Home Pay"};
            CellStyle titleStyle = createTitleStyle(workbook);
            CellStyle subtitleStyle = createSubtitleStyle(workbook);
            CellStyle headerStyle = createHeaderStyle(workbook);
            CellStyle bodyStyle = createBodyStyle(workbook);
            CellStyle moneyStyle = createMoneyStyle(workbook);

            Row titleRow = sheet.createRow(0);
            titleRow.createCell(0).setCellValue("Laporan Penggajian PaySlip Pro");
            titleRow.getCell(0).setCellStyle(titleStyle);
            sheet.addMergedRegion(new CellRangeAddress(0, 0, 0, headers.length - 1));

            Row subtitleRow = sheet.createRow(1);
            subtitleRow.createCell(0).setCellValue("Periode: " + laporan.getBulan() + "/" + laporan.getTahun());
            subtitleRow.getCell(0).setCellStyle(subtitleStyle);
            sheet.addMergedRegion(new CellRangeAddress(1, 1, 0, headers.length - 1));

            Row headerRow = sheet.createRow(3);
            writeHeaders(headerRow, headers, headerStyle);

            int rowIndex = 4;
            for (LaporanPenggajianRes.Detail detail : laporan.getDetail()) {
                Row row = sheet.createRow(rowIndex++);
                row.createCell(0).setCellValue(detail.getNo());
                row.createCell(1).setCellValue(detail.getNip());
                row.createCell(2).setCellValue(detail.getNamaKaryawan());
                row.createCell(3).setCellValue(detail.getJabatan());
                row.createCell(4).setCellValue(detail.getStatusPtkp());
                row.createCell(5).setCellValue(detail.getMetodePajak());
                row.createCell(6).setCellValue(detail.getGajiPokok().doubleValue());
                row.createCell(7).setCellValue(detail.getTotalTunjangan().doubleValue());
                row.createCell(8).setCellValue(detail.getBonus().doubleValue());
                row.createCell(9).setCellValue(detail.getBruto().doubleValue());
                row.createCell(10).setCellValue(detail.getTotalPotongan().doubleValue());
                row.createCell(11).setCellValue(detail.getPph21().doubleValue());
                row.createCell(12).setCellValue(detail.getTakeHomePay().doubleValue());
                styleDataRow(row, headers.length, bodyStyle, moneyStyle, 6, 7, 8, 9, 10, 11, 12);
            }
            formatSheet(sheet, 3, headers.length);
            workbook.write(outputStream);
            return outputStream.toByteArray();
        }
    }

    @Override
    public byte[] exportLaporanPenggajianPdf(Integer periodeId) throws Exception {
        LaporanPenggajianRes laporan = getLaporanPenggajian(periodeId);
        List<String> lines = new ArrayList<>();
        lines.add("Periode: " + laporan.getBulan() + "/" + laporan.getTahun());
        lines.add("Total karyawan: " + laporan.getTotalKaryawan());
        lines.add("Total bruto: " + laporan.getTotalPenghasilanBruto());
        lines.add("Total PPh21: " + laporan.getTotalPph21());
        lines.add("Total take home pay: " + laporan.getTotalTakeHomePay());
        lines.add("Total beban perusahaan: " + laporan.getTotalBebanPerusahaan());
        lines.add("");
        for (LaporanPenggajianRes.Detail detail : laporan.getDetail()) {
            lines.add(detail.getNo() + ". " + detail.getNip() + " - " + detail.getNamaKaryawan()
                    + " | Bruto " + detail.getBruto()
                    + " | PPh21 " + detail.getPph21()
                    + " | THP " + detail.getTakeHomePay());
        }
        return SimplePdfUtil.createPdf("Laporan Penggajian PaySlip Pro", lines);
    }

    //Rekap PPh21: PPh21 dipotong karyawan vs ditanggung perusahaan, tunjangan pajak gross-up
    @Override
    public RekapPph21BulananRes getRekapPph21Bulanan(Integer periodeId) throws Exception {
        return getRekapPph21Bulanan(periodeId, null);
    }

    @Override
    public RekapPph21BulananRes getRekapPph21Bulanan(Integer periodeId, String keyword) throws Exception {
        try {
            PeriodeGaji periodeGaji = getPeriode(periodeId);
            List<SlipGaji> listSlipGaji = getSlipByPeriode(periodeId, keyword);

            RekapPph21BulananRes res = new RekapPph21BulananRes();
            res.setPeriodeId(periodeGaji.getId());
            res.setBulan(periodeGaji.getBulan());
            res.setTahun(periodeGaji.getTahun());
            res.setTotalKaryawan(listSlipGaji.size());
            res.setTotalBruto(BigDecimal.ZERO);
            res.setTotalPph21(BigDecimal.ZERO);
            res.setTotalPph21DitanggungKaryawan(BigDecimal.ZERO);
            res.setTotalPph21DitanggungPerusahaan(BigDecimal.ZERO);
            res.setTotalTunjanganPajakGrossUp(BigDecimal.ZERO);

            List<RekapPph21BulananRes.Detail> details = new ArrayList<>();
            int no = 1;
            for (SlipGaji slipGaji : listSlipGaji) {
                BigDecimal pph21 = setDefaultZero(slipGaji.getPph21());
                BigDecimal tunjanganPajak = setDefaultZero(slipGaji.getGrossUpTambahan());
                boolean ditanggungPerusahaan = "PERUSAHAAN".equalsIgnoreCase(slipGaji.getPph21DitanggungSiapa());

                RekapPph21BulananRes.Detail detail = new RekapPph21BulananRes.Detail();
                detail.setNo(no++);
                detail.setNip(slipGaji.getKaryawan().getNip());
                detail.setNamaKaryawan(slipGaji.getKaryawan().getNama());
                detail.setStatusPtkp(slipGaji.getKaryawan().getPtkp().getKodePtkp());
                detail.setKategoriTer(slipGaji.getKategoriTer());
                detail.setMetodePajak(slipGaji.getMetodePph21());
                detail.setPenghasilanBruto(setDefaultZero(slipGaji.getGajiBruto()));
                detail.setTarifTer(setDefaultZero(slipGaji.getTarifPph21()));
                detail.setPph21(pph21);
                detail.setTunjanganPajak(tunjanganPajak);
                detail.setPph21Dipotong(ditanggungPerusahaan ? BigDecimal.ZERO : pph21);
                detail.setPph21DitanggungPerusahaan(ditanggungPerusahaan ? pph21 : BigDecimal.ZERO);
                details.add(detail);

                res.setTotalBruto(res.getTotalBruto().add(detail.getPenghasilanBruto()));
                res.setTotalPph21(res.getTotalPph21().add(pph21));
                res.setTotalPph21DitanggungKaryawan(res.getTotalPph21DitanggungKaryawan().add(detail.getPph21Dipotong()));
                res.setTotalPph21DitanggungPerusahaan(res.getTotalPph21DitanggungPerusahaan().add(detail.getPph21DitanggungPerusahaan()));
                res.setTotalTunjanganPajakGrossUp(res.getTotalTunjanganPajakGrossUp().add(tunjanganPajak));
            }

            res.setDetail(details);
            return res;
        } catch (Exception e) {
            throw new Exception(e.getMessage());
        }
    }

    @Override
    public byte[] exportRekapPph21BulananExcel(Integer periodeId) throws Exception {
        RekapPph21BulananRes laporan = getRekapPph21Bulanan(periodeId);
        try (Workbook workbook = new XSSFWorkbook();
                ByteArrayOutputStream outputStream = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet("Rekap PPh21");
            String[] headers = {"No", "NIP", "Nama", "PTKP", "Kategori TER", "Metode Pajak",
                    "Bruto", "Tarif", "PPh21", "Tunjangan Pajak", "PPh21 Dipotong", "PPh21 Perusahaan"};
            CellStyle titleStyle = createTitleStyle(workbook);
            CellStyle subtitleStyle = createSubtitleStyle(workbook);
            CellStyle headerStyle = createHeaderStyle(workbook);
            CellStyle bodyStyle = createBodyStyle(workbook);
            CellStyle moneyStyle = createMoneyStyle(workbook);
            CellStyle percentStyle = createPercentStyle(workbook);

            Row titleRow = sheet.createRow(0);
            titleRow.createCell(0).setCellValue("Rekap PPh21 Bulanan PaySlip Pro");
            titleRow.getCell(0).setCellStyle(titleStyle);
            sheet.addMergedRegion(new CellRangeAddress(0, 0, 0, headers.length - 1));

            Row subtitleRow = sheet.createRow(1);
            subtitleRow.createCell(0).setCellValue("Periode: " + laporan.getBulan() + "/" + laporan.getTahun());
            subtitleRow.getCell(0).setCellStyle(subtitleStyle);
            sheet.addMergedRegion(new CellRangeAddress(1, 1, 0, headers.length - 1));

            Row headerRow = sheet.createRow(3);
            writeHeaders(headerRow, headers, headerStyle);

            int rowIndex = 4;
            for (RekapPph21BulananRes.Detail detail : laporan.getDetail()) {
                Row row = sheet.createRow(rowIndex++);
                row.createCell(0).setCellValue(detail.getNo());
                row.createCell(1).setCellValue(detail.getNip());
                row.createCell(2).setCellValue(detail.getNamaKaryawan());
                row.createCell(3).setCellValue(detail.getStatusPtkp());
                row.createCell(4).setCellValue(detail.getKategoriTer());
                row.createCell(5).setCellValue(detail.getMetodePajak());
                row.createCell(6).setCellValue(detail.getPenghasilanBruto().doubleValue());
                row.createCell(7).setCellValue(detail.getTarifTer().doubleValue());
                row.createCell(8).setCellValue(detail.getPph21().doubleValue());
                row.createCell(9).setCellValue(detail.getTunjanganPajak().doubleValue());
                row.createCell(10).setCellValue(detail.getPph21Dipotong().doubleValue());
                row.createCell(11).setCellValue(detail.getPph21DitanggungPerusahaan().doubleValue());
                styleDataRow(row, headers.length, bodyStyle, moneyStyle, 6, 8, 9, 10, 11);
                row.getCell(7).setCellStyle(percentStyle);
            }
            formatSheet(sheet, 3, headers.length);
            workbook.write(outputStream);
            return outputStream.toByteArray();
        }
    }

    @Override
    public byte[] exportRekapPph21BulananPdf(Integer periodeId) throws Exception {
        RekapPph21BulananRes laporan = getRekapPph21Bulanan(periodeId);
        List<String> lines = new ArrayList<>();
        lines.add("Periode: " + laporan.getBulan() + "/" + laporan.getTahun());
        lines.add("Total karyawan: " + laporan.getTotalKaryawan());
        lines.add("Total bruto: " + laporan.getTotalBruto());
        lines.add("Total PPh21: " + laporan.getTotalPph21());
        lines.add("PPh21 dipotong karyawan: " + laporan.getTotalPph21DitanggungKaryawan());
        lines.add("PPh21 ditanggung perusahaan: " + laporan.getTotalPph21DitanggungPerusahaan());
        lines.add("");
        for (RekapPph21BulananRes.Detail detail : laporan.getDetail()) {
            lines.add(detail.getNo() + ". " + detail.getNip() + " - " + detail.getNamaKaryawan()
                    + " | Bruto " + detail.getPenghasilanBruto()
                    + " | PPh21 " + detail.getPph21());
        }
        return SimplePdfUtil.createPdf("Rekap PPh21 Bulanan PaySlip Pro", lines);
    }

    //Form 1721-A1: bruto setahun, biaya jabatan, PTKP, PKP, PPh21 terutang setahun
    @Override
    public BuktiPotong1721A1Res getBuktiPotong1721A1(Integer karyawanId, Integer tahun) throws Exception {
        try {
            Karyawan karyawan = karyawanRepository.findById(karyawanId).orElse(null);
            if (karyawan == null) {
                throw new Exception("Data karyawan tidak ditemukan");
            }
            validateKaryawanAccess(karyawan);

            List<SlipGaji> listSlipGaji = slipGajiRepository.findByKaryawanId(karyawanId);
            BigDecimal brutoSetahun = BigDecimal.ZERO;
            BigDecimal iuranPengurang = BigDecimal.ZERO;
            BigDecimal pph21Dipotong = BigDecimal.ZERO;

            for (SlipGaji slipGaji : listSlipGaji) {
                if (slipGaji.getPeriodeGaji() != null && tahun.equals(slipGaji.getPeriodeGaji().getTahun())) {
                    brutoSetahun = brutoSetahun.add(setDefaultZero(slipGaji.getGajiBruto()));
                    iuranPengurang = iuranPengurang
                            .add(setDefaultZero(slipGaji.getJhtKaryawan()))
                            .add(setDefaultZero(slipGaji.getJpKaryawan()))
                            .add(setDefaultZero(slipGaji.getIuranPensiun()));
                    pph21Dipotong = pph21Dipotong.add(setDefaultZero(slipGaji.getPph21()));
                }
            }

            if (brutoSetahun.compareTo(BigDecimal.ZERO) == 0) {
                throw new Exception("Data slip gaji tahun pajak tidak ditemukan");
            }

            BigDecimal biayaJabatan = hitungBiayaJabatan(brutoSetahun);
            BigDecimal totalPengurang = biayaJabatan.add(iuranPengurang);
            BigDecimal netoSetahun = brutoSetahun.subtract(totalPengurang);
            BigDecimal ptkp = karyawan.getPtkp().getNominalPtkp();
            BigDecimal pkp = bulatkanPkp(netoSetahun.subtract(ptkp));

            BuktiPotong1721A1Res res = new BuktiPotong1721A1Res();
            res.setTahunPajak(tahun);
            res.setNamaPerusahaan("PaySlip Pro");
            res.setNpwpPerusahaan("-");
            res.setKaryawanId(karyawan.getId());
            res.setNamaKaryawan(karyawan.getNama());
            res.setNip(karyawan.getNip());
            res.setNpwpKaryawan(formatNpwp(karyawan));
            res.setStatusPtkp(karyawan.getPtkp().getKodePtkp());
            res.setJabatan(karyawan.getJabatan());
            res.setPenghasilanBrutoSetahun(brutoSetahun);
            res.setBiayaJabatan(biayaJabatan);
            res.setIuranPensiunBpjsPengurang(iuranPengurang);
            res.setTotalPengurang(totalPengurang);
            res.setPenghasilanNetoSetahun(netoSetahun);
            res.setPtkp(ptkp);
            res.setPkp(pkp);
            res.setPph21TerutangSetahun(pph21Dipotong);
            res.setPph21TelahDipotong(pph21Dipotong);
            res.setStatusPajak("NIHIL");
            res.setTanggalCetak(LocalDate.now());
            return res;
        } catch (AccessDeniedException e) {
            throw e;
        } catch (Exception e) {
            throw new Exception(e.getMessage());
        }
    }

    //Cari semua karyawan → generate bukti potong masing-masing
    @Override
    public List<BuktiPotong1721A1Res> searchBuktiPotong1721A1(String keyword, Integer tahun) throws Exception {
        try {
            List<Karyawan> listKaryawan = (keyword == null || keyword.trim().isEmpty())
                    ? karyawanRepository.findAll()
                    : karyawanRepository.searchKaryawan(keyword.trim());
            List<BuktiPotong1721A1Res> result = new ArrayList<>();

            for (Karyawan karyawan : listKaryawan) {
                try {
                    result.add(getBuktiPotong1721A1(karyawan.getId(), tahun));
                } catch (Exception e) {
                    if (!"Data slip gaji tahun pajak tidak ditemukan".equals(e.getMessage())) {
                        throw e;
                    }
                }
            }

            return result;
        } catch (Exception e) {
            throw new Exception(e.getMessage());
        }
    }

    @Override
    public byte[] exportBuktiPotong1721A1Pdf(Integer karyawanId, Integer tahun) throws Exception {
        BuktiPotong1721A1Res buktiPotong = getBuktiPotong1721A1(karyawanId, tahun);
        List<String> lines = new ArrayList<>();
        lines.add("Tahun pajak: " + buktiPotong.getTahunPajak());
        lines.add("Nama karyawan: " + buktiPotong.getNamaKaryawan());
        lines.add("NIP: " + buktiPotong.getNip());
        lines.add("NPWP: " + buktiPotong.getNpwpKaryawan());
        lines.add("Status PTKP: " + buktiPotong.getStatusPtkp());
        lines.add("Jabatan: " + buktiPotong.getJabatan());
        lines.add("Penghasilan bruto setahun: " + buktiPotong.getPenghasilanBrutoSetahun());
        lines.add("Biaya jabatan: " + buktiPotong.getBiayaJabatan());
        lines.add("Total pengurang: " + buktiPotong.getTotalPengurang());
        lines.add("Penghasilan neto setahun: " + buktiPotong.getPenghasilanNetoSetahun());
        lines.add("PTKP: " + buktiPotong.getPtkp());
        lines.add("PKP: " + buktiPotong.getPkp());
        lines.add("PPh21 terutang setahun: " + buktiPotong.getPph21TerutangSetahun());
        lines.add("Status pajak: " + buktiPotong.getStatusPajak());
        lines.add("Tanggal cetak: " + buktiPotong.getTanggalCetak());
        return SimplePdfUtil.createPdf("Bukti Potong 1721-A1 PaySlip Pro", lines);
    }

    private PeriodeGaji getPeriode(Integer periodeId) throws Exception {
        PeriodeGaji periodeGaji = periodeGajiRepository.findById(periodeId).orElse(null);
        if (periodeGaji == null) {
            throw new Exception("Data periode gaji tidak ditemukan");
        }
        return periodeGaji;
    }

    private List<SlipGaji> getSlipByPeriode(Integer periodeId) throws Exception {
        return getSlipByPeriode(periodeId, null);
    }

    private List<SlipGaji> getSlipByPeriode(Integer periodeId, String keyword) throws Exception {
        List<SlipGaji> listSlipGaji = slipGajiRepository.findByPeriodeGajiId(periodeId);
        //slip gaji diambil dari database, lalu filter untuk membuang record yang Karyawan-nya null (tidak valid):
        listSlipGaji = listSlipGaji.stream()
                .filter(slip -> slip.getKaryawan() != null)
                .toList();
        if (keyword != null && !keyword.trim().isEmpty()) {
            String normalizedKeyword = keyword.trim().toLowerCase();
            listSlipGaji = listSlipGaji.stream()
                    .filter(slipGaji -> isSlipMatchKeyword(slipGaji, normalizedKeyword))
                    .toList();
        }

        if (listSlipGaji.isEmpty()) {
            throw new Exception("Data slip gaji pada periode ini belum tersedia");
        }
        return listSlipGaji;
    }
    //tambah guard clause agar aman saat filter keyword
    private boolean isSlipMatchKeyword(SlipGaji slipGaji, String keyword) {
        if (slipGaji.getKaryawan() == null) return false;
        return containsIgnoreCase(slipGaji.getKaryawan().getNama(), keyword)
                || containsIgnoreCase(slipGaji.getKaryawan().getNip(), keyword)
                || containsIgnoreCase(slipGaji.getKaryawan().getJabatan(), keyword)
                || containsIgnoreCase(slipGaji.getKaryawan().getPtkp().getKodePtkp(), keyword)
                || containsIgnoreCase(slipGaji.getMetodePph21(), keyword)
                || containsIgnoreCase(slipGaji.getKategoriTer(), keyword)
                || containsIgnoreCase(slipGaji.getSkemaPph21(), keyword);
    }

    private boolean containsIgnoreCase(String value, String keyword) {
        return value != null && value.toLowerCase().contains(keyword);
    }

    private String formatNpwp(Karyawan karyawan) {
        if (karyawan == null || Boolean.FALSE.equals(karyawan.getPunyaNpwp())) {
            return "Tidak punya NPWP";
        }

        return karyawan.getNpwp() == null || karyawan.getNpwp().isBlank()
                ? "-"
                : karyawan.getNpwp();
    }

    //Fitur keamanan yang sama: jika role KARYAWAN, hanya boleh akses data sendiri. Admin bebas.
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
            throw new AccessDeniedException("Karyawan hanya boleh mengakses data miliknya sendiri");
        }
    }

    private BigDecimal hitungBiayaJabatan(BigDecimal penghasilanBrutoTahunan) {
        BigDecimal biayaJabatan = penghasilanBrutoTahunan
                .multiply(BigDecimal.valueOf(5))
                .divide(BigDecimal.valueOf(100), 0, RoundingMode.HALF_UP);
        BigDecimal batasMaksimum = BigDecimal.valueOf(6000000);
        return biayaJabatan.compareTo(batasMaksimum) > 0 ? batasMaksimum : biayaJabatan;
    }

    private BigDecimal bulatkanPkp(BigDecimal pkp) {
        if (pkp.compareTo(BigDecimal.ZERO) < 0) {
            return BigDecimal.ZERO;
        }
        return pkp.divide(BigDecimal.valueOf(1000), 0, RoundingMode.DOWN)
                .multiply(BigDecimal.valueOf(1000));
    }

    private BigDecimal setDefaultZero(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
    }

    private CellStyle createHeaderStyle(Workbook workbook) {
        Font font = workbook.createFont();
        font.setBold(true);
        font.setColor(IndexedColors.WHITE.getIndex());
        CellStyle style = workbook.createCellStyle();
        style.setFont(font);
        style.setFillForegroundColor(IndexedColors.DARK_BLUE.getIndex());
        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        style.setAlignment(HorizontalAlignment.CENTER);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        style.setBorderTop(BorderStyle.THIN);
        style.setBorderBottom(BorderStyle.THIN);
        style.setBorderLeft(BorderStyle.THIN);
        style.setBorderRight(BorderStyle.THIN);
        return style;
    }

    private CellStyle createTitleStyle(Workbook workbook) {
        Font font = workbook.createFont();
        font.setBold(true);
        font.setFontHeightInPoints((short) 16);
        font.setColor(IndexedColors.DARK_BLUE.getIndex());
        CellStyle style = workbook.createCellStyle();
        style.setFont(font);
        style.setAlignment(HorizontalAlignment.LEFT);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        return style;
    }

    private CellStyle createSubtitleStyle(Workbook workbook) {
        Font font = workbook.createFont();
        font.setItalic(true);
        font.setColor(IndexedColors.GREY_50_PERCENT.getIndex());
        CellStyle style = workbook.createCellStyle();
        style.setFont(font);
        style.setAlignment(HorizontalAlignment.LEFT);
        return style;
    }

    private CellStyle createBodyStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        style.setBorderTop(BorderStyle.THIN);
        style.setBorderBottom(BorderStyle.THIN);
        style.setBorderLeft(BorderStyle.THIN);
        style.setBorderRight(BorderStyle.THIN);
        style.setWrapText(false);
        return style;
    }

    private CellStyle createMoneyStyle(Workbook workbook) {
        CellStyle style = createBodyStyle(workbook);
        style.setDataFormat(workbook.createDataFormat().getFormat("\"Rp\" #,##0"));
        style.setAlignment(HorizontalAlignment.RIGHT);
        return style;
    }

    private CellStyle createPercentStyle(Workbook workbook) {
        CellStyle style = createBodyStyle(workbook);
        style.setDataFormat(workbook.createDataFormat().getFormat("0.00"));
        style.setAlignment(HorizontalAlignment.RIGHT);
        return style;
    }

    private void writeHeaders(Row row, String[] headers, CellStyle style) {
        for (int i = 0; i < headers.length; i++) {
            row.createCell(i).setCellValue(headers[i]);
            row.getCell(i).setCellStyle(style);
        }
        row.setHeightInPoints(24);
    }

    private void styleDataRow(Row row, int totalColumn, CellStyle bodyStyle, CellStyle moneyStyle, int... moneyColumns) {
        for (int i = 0; i < totalColumn; i++) {
            Cell cell = row.getCell(i);
            if (cell == null) {
                cell = row.createCell(i);
            }
            cell.setCellStyle(isColumnIncluded(i, moneyColumns) ? moneyStyle : bodyStyle);
        }
    }

    private boolean isColumnIncluded(int column, int[] columns) {
        for (int item : columns) {
            if (item == column) {
                return true;
            }
        }
        return false;
    }

    private void formatSheet(Sheet sheet, int headerRowIndex, int totalColumn) {
        sheet.createFreezePane(0, headerRowIndex + 1);
        sheet.setAutoFilter(new CellRangeAddress(headerRowIndex, headerRowIndex, 0, totalColumn - 1));
        for (int i = 0; i < totalColumn; i++) {
            sheet.autoSizeColumn(i);
            int currentWidth = sheet.getColumnWidth(i);
            int minWidth = i == 2 ? 5200 : 3400;
            sheet.setColumnWidth(i, Math.max(currentWidth, minWidth));
        }
    }
}
