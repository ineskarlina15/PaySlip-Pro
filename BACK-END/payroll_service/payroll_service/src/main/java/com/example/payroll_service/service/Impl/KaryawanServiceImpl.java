package com.example.payroll_service.service.Impl;

import java.io.ByteArrayOutputStream;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.CellType;
import org.apache.poi.ss.usermodel.DateUtil;
import org.apache.poi.ss.usermodel.Font;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.example.payroll_service.entity.Karyawan;
import com.example.payroll_service.entity.Ptkp;
import com.example.payroll_service.payload.req.KaryawanReq;
import com.example.payroll_service.payload.res.KaryawanRes;
import com.example.payroll_service.repository.KaryawanRepository;
import com.example.payroll_service.repository.PtkpRepository;
import com.example.payroll_service.service.KaryawanService;


@Service
public class KaryawanServiceImpl implements KaryawanService{
    private static final String[] KARYAWAN_EXCEL_HEADERS = {
            "user_id", "kode_ptkp", "nip", "nama", "email", "npwp", "punya_npwp",
            "jabatan", "tanggal_masuk", "status_karyawan", "is_active"
    };

    @Autowired
    KaryawanRepository karyawanRepository;

    @Autowired
    PtkpRepository ptkpRepository;

    @Override
    public List<KaryawanRes> getDataKaryawan() throws Exception{
        List<Karyawan> listKaryawan = karyawanRepository.findAll();
        List<KaryawanRes> result = new ArrayList<>();

        for (Karyawan karyawan : listKaryawan) {
            KaryawanRes res = new KaryawanRes();

            res.setKaryawanIdRes(karyawan.getId());
            res.setUserIdRes(karyawan.getIdUser());
            res.setPtkpIdRes(karyawan.getPtkp().getId());
            res.setKodePtkpRes(karyawan.getPtkp().getKodePtkp());
            res.setKategoriPtkpRes(karyawan.getPtkp().getKategoriTer());
            res.setNipRes(karyawan.getNip());
            res.setNamaRes(karyawan.getNama());
            res.setEmailRes(karyawan.getEmail());
            res.setNpwpRes(karyawan.getNpwp());
            res.setPunyaNpwpRes(resolvePunyaNpwp(karyawan));
            res.setJabatanRes(karyawan.getJabatan());
            res.setTanggalMasukRes(karyawan.getTanggalMasuk());
            res.setStatusKaryawanRes(karyawan.getStatusKaryawan());
            res.setIsActiveRes(karyawan.getIsActive());

            result.add(res);
        }
        return result;
    }

    @Override
    public List<KaryawanRes> searchDataKaryawan(String keyword) throws Exception {
        if (keyword == null || keyword.trim().isEmpty()) {
            return getDataKaryawan();
        }

        List<Karyawan> listKaryawan = karyawanRepository.searchKaryawan(keyword.trim());
        List<KaryawanRes> result = new ArrayList<>();

        for (Karyawan karyawan : listKaryawan) {
            KaryawanRes res = new KaryawanRes();

            res.setKaryawanIdRes(karyawan.getId());
            res.setUserIdRes(karyawan.getIdUser());
            res.setPtkpIdRes(karyawan.getPtkp().getId());
            res.setKodePtkpRes(karyawan.getPtkp().getKodePtkp());
            res.setKategoriPtkpRes(karyawan.getPtkp().getKategoriTer());
            res.setNipRes(karyawan.getNip());
            res.setNamaRes(karyawan.getNama());
            res.setEmailRes(karyawan.getEmail());
            res.setNpwpRes(karyawan.getNpwp());
            res.setPunyaNpwpRes(resolvePunyaNpwp(karyawan));
            res.setJabatanRes(karyawan.getJabatan());
            res.setTanggalMasukRes(karyawan.getTanggalMasuk());
            res.setStatusKaryawanRes(karyawan.getStatusKaryawan());
            res.setIsActiveRes(karyawan.getIsActive());

            result.add(res);
        }

        return result;
    }

    @Override
    public KaryawanRes getDataKaryawanById(Integer karyawanId) throws Exception{
        Karyawan karyawan = karyawanRepository.findById(karyawanId).orElse(null);

        if (karyawan == null) {
            throw new Exception("Data karyawan tidak ditemukan");
        }

        KaryawanRes res = new KaryawanRes();

        res.setKaryawanIdRes(karyawan.getId());
        res.setUserIdRes(karyawan.getIdUser());
        res.setPtkpIdRes(karyawan.getPtkp().getId());
        res.setKodePtkpRes(karyawan.getPtkp().getKodePtkp());
        res.setKategoriPtkpRes(karyawan.getPtkp().getKategoriTer());
        res.setNipRes(karyawan.getNip());
        res.setNamaRes(karyawan.getNama());
        res.setEmailRes(karyawan.getEmail());
        res.setNpwpRes(karyawan.getNpwp());
        res.setPunyaNpwpRes(resolvePunyaNpwp(karyawan));
        res.setJabatanRes(karyawan.getJabatan());
        res.setTanggalMasukRes(karyawan.getTanggalMasuk());
        res.setStatusKaryawanRes(karyawan.getStatusKaryawan());
        res.setIsActiveRes(karyawan.getIsActive());

        return res;
    }

    @Override
    public KaryawanRes getDataKaryawanByUserId(Integer userId) throws Exception {
        Karyawan karyawan = karyawanRepository.findByUserId(userId).orElse(null);

        if (karyawan == null) {
            throw new Exception("Data karyawan tidak ditemukan");
        }

        // Fungsinya memastikan role KARYAWAN hanya bisa melihat data miliknya sendiri.
        validateKaryawanUserAccess(karyawan, userId); 

        KaryawanRes res = new KaryawanRes();

        res.setKaryawanIdRes(karyawan.getId());
        res.setUserIdRes(karyawan.getIdUser());
        res.setPtkpIdRes(karyawan.getPtkp().getId());
        res.setKodePtkpRes(karyawan.getPtkp().getKodePtkp());
        res.setKategoriPtkpRes(karyawan.getPtkp().getKategoriTer());
        res.setNipRes(karyawan.getNip());
        res.setNamaRes(karyawan.getNama());
        res.setEmailRes(karyawan.getEmail());
        res.setNpwpRes(karyawan.getNpwp());
        res.setPunyaNpwpRes(resolvePunyaNpwp(karyawan));
        res.setJabatanRes(karyawan.getJabatan());
        res.setTanggalMasukRes(karyawan.getTanggalMasuk());
        res.setStatusKaryawanRes(karyawan.getStatusKaryawan());
        res.setIsActiveRes(karyawan.getIsActive());

        return res;
    }
     
    @Override
    public void insertDataKaryawan(KaryawanReq payload) throws Exception{
        if (karyawanRepository.existsByNip(payload.getNipReq())) {
            throw new Exception("NIP sudah digunakan");
        }

        if (karyawanRepository.existsByEmail(payload.getEmailReq())) {
            throw new Exception("Email sudah digunakan");
        }

        Ptkp ptkp = getPtkpFromPayload(payload);
        validateNpwp(payload);

        Karyawan karyawan = new Karyawan();

        karyawan.setIdUser(payload.getUserIdReq());
        karyawan.setPtkp(ptkp);
        karyawan.setNip(payload.getNipReq());
        karyawan.setNama(payload.getNamaReq());
        karyawan.setEmail(payload.getEmailReq());
        applyNpwpPayload(karyawan, payload);
        karyawan.setJabatan(payload.getJabatanReq());
        karyawan.setTanggalMasuk(payload.getTanggalMasukReq());
        karyawan.setStatusKaryawan(payload.getStatusKaryawanReq());

        if (payload.getIsActiveReq() == null) {
            karyawan.setIsActive(true);
        } else {
            karyawan.setIsActive(payload.getIsActiveReq());
        }

        karyawanRepository.save(karyawan);
    }

    @Override
    public void updateDataKaryawan(Integer karyawanId,KaryawanReq payload) throws Exception{
        Karyawan karyawan = karyawanRepository.findById(karyawanId).orElse(null);

        if(karyawan == null){
            throw new Exception("Data karyawan tidak ditemukan");
        }

        if (karyawanRepository.existsByNip(payload.getNipReq())
                && !karyawan.getNip().equals(payload.getNipReq())) {
            throw new Exception("NIP sudah digunakan");
        }

        if (karyawanRepository.existsByEmail(payload.getEmailReq()) && !karyawan.getEmail().equals(payload.getEmailReq())) {
            throw new Exception("Email sudah digunakan");
        }

        Ptkp ptkp = getPtkpFromPayload(payload);
        validateNpwp(payload);

        karyawan.setIdUser(payload.getUserIdReq());
        karyawan.setPtkp(ptkp);
        karyawan.setNip(payload.getNipReq());
        karyawan.setNama(payload.getNamaReq());
        karyawan.setEmail(payload.getEmailReq());
        applyNpwpPayload(karyawan, payload);
        karyawan.setJabatan(payload.getJabatanReq());
        karyawan.setTanggalMasuk(payload.getTanggalMasukReq());
        karyawan.setStatusKaryawan(payload.getStatusKaryawanReq());

        if (payload.getIsActiveReq() != null) {
            karyawan.setIsActive(payload.getIsActiveReq());
        }

        karyawanRepository.save(karyawan);
    }

    @Override
    public void deleteDataKaryawan(Integer karyawanId) throws Exception{
        Karyawan karyawan = karyawanRepository.findById(karyawanId).orElse(null);

        if (karyawan == null) {
            throw new Exception("Data karyawan tidak ditemukan");
        }

        karyawan.setIsActive(false);
        karyawanRepository.save(karyawan);
    }

    @Override
    public byte[] downloadTemplateKaryawanExcel() throws Exception {
        try (Workbook workbook = new XSSFWorkbook();
            ByteArrayOutputStream outputStream = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet("Template Karyawan");

            CellStyle headerStyle = createHeaderStyle(workbook); //membuat style header
            Row headerRow = sheet.createRow(0); //membuat baris header

            for (int i = 0; i < KARYAWAN_EXCEL_HEADERS.length; i++) {
                headerRow.createCell(i).setCellValue(KARYAWAN_EXCEL_HEADERS[i]);
                headerRow.getCell(i).setCellStyle(headerStyle);
            }

            Row exampleRow = sheet.createRow(1);
            exampleRow.createCell(0).setCellValue(1);
            exampleRow.createCell(1).setCellValue("TK/0");
            exampleRow.createCell(2).setCellValue("EMP001");
            exampleRow.createCell(3).setCellValue("Budi Santoso");
            exampleRow.createCell(4).setCellValue("budi@payslippro.com");
            exampleRow.createCell(5).setCellValue("1234567890123456");
            exampleRow.createCell(6).setCellValue(true);
            exampleRow.createCell(7).setCellValue("Finance Staff");
            exampleRow.createCell(8).setCellValue("2026-06-01");
            exampleRow.createCell(9).setCellValue("Tetap");
            exampleRow.createCell(10).setCellValue(true);

            autoSizeColumns(sheet);

            workbook.write(outputStream);
            return outputStream.toByteArray();
            /* Kenapa return byte[]? Karena controller akan mengirimnya sebagai file download. */
        }
    }

    @Override
    public byte[] exportKaryawanExcel() throws Exception {
        List<Karyawan> listKaryawan = karyawanRepository.findAll();

        try (Workbook workbook = new XSSFWorkbook();
                ByteArrayOutputStream outputStream = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet("Data Karyawan");
            CellStyle headerStyle = createHeaderStyle(workbook);

            Row titleRow = sheet.createRow(0);
            titleRow.createCell(0).setCellValue("Data Karyawan PaySlip Pro");

            Row headerRow = sheet.createRow(2);
            for (int i = 0; i < KARYAWAN_EXCEL_HEADERS.length; i++) {
                headerRow.createCell(i).setCellValue(KARYAWAN_EXCEL_HEADERS[i]);
                headerRow.getCell(i).setCellStyle(headerStyle);
            }

            int rowIndex = 3;
            for (Karyawan karyawan : listKaryawan) {
                Row row = sheet.createRow(rowIndex);
                row.createCell(0).setCellValue(karyawan.getIdUser());
                row.createCell(1).setCellValue(karyawan.getPtkp().getKodePtkp());
                row.createCell(2).setCellValue(karyawan.getNip());
                row.createCell(3).setCellValue(karyawan.getNama());
                row.createCell(4).setCellValue(karyawan.getEmail());
                row.createCell(5).setCellValue(karyawan.getNpwp());
                row.createCell(6).setCellValue(resolvePunyaNpwp(karyawan));
                row.createCell(7).setCellValue(karyawan.getJabatan());
                row.createCell(8).setCellValue(
                        karyawan.getTanggalMasuk() == null
                                ? ""
                                : karyawan.getTanggalMasuk().toString()
                );
                row.createCell(9).setCellValue(karyawan.getStatusKaryawan());
                row.createCell(10).setCellValue(Boolean.TRUE.equals(karyawan.getIsActive()));
                rowIndex++;
            }

            autoSizeColumns(sheet);

            workbook.write(outputStream);

            return outputStream.toByteArray();
        }
    }

    @Override
    public Integer uploadKaryawanExcel(MultipartFile file) throws Exception {
        if (file == null || file.isEmpty()) {
            throw new Exception("File Excel wajib diisi");
        }

        String originalFilename = file.getOriginalFilename();
        if (originalFilename == null || !originalFilename.endsWith(".xlsx")) {
            throw new Exception("Format file harus .xlsx");
        }

        int totalSaved = 0;

        try (Workbook workbook = new XSSFWorkbook(file.getInputStream())) {
            Sheet sheet = workbook.getSheetAt(0);

            for (int rowIndex = 1; rowIndex <= sheet.getLastRowNum(); rowIndex++) {
                Row row = sheet.getRow(rowIndex);
                if (row == null || isBlankRow(row)) {
                    continue;
                }

                KaryawanReq payload = new KaryawanReq();
                payload.setUserIdReq(getIntegerCellValue(row.getCell(0), rowIndex, "user_id"));
                payload.setKodePtkpReq(getStringCellValue(row.getCell(1)));
                payload.setNipReq(getStringCellValue(row.getCell(2)));
                payload.setNamaReq(getStringCellValue(row.getCell(3)));
                payload.setEmailReq(getStringCellValue(row.getCell(4)));
                payload.setNpwpReq(getStringCellValue(row.getCell(5)));
                payload.setPunyaNpwpReq(getBooleanCellValue(row.getCell(6)));
                payload.setJabatanReq(getStringCellValue(row.getCell(7)));
                payload.setTanggalMasukReq(getLocalDateCellValue(row.getCell(8), rowIndex));
                payload.setStatusKaryawanReq(getStringCellValue(row.getCell(9)));
                payload.setIsActiveReq(getBooleanCellValue(row.getCell(10)));

                validateUploadRow(payload, rowIndex);

                Optional<Karyawan> existing = karyawanRepository.findByNip(payload.getNipReq());
                if (existing.isPresent()) {
                    updateDataKaryawan(existing.get().getId(), payload);
                } else {
                    insertDataKaryawan(payload);
                }
                totalSaved++;
            }
        }

        if (totalSaved == 0) {
            throw new Exception("File Excel tidak berisi data karyawan");
        }

        return totalSaved;
    }

    private void validateUploadRow(KaryawanReq payload, int rowIndex) throws Exception {
        int excelRowNumber = rowIndex + 1;

        if (payload.getUserIdReq() == null) {
            throw new Exception("Baris " + excelRowNumber + ": user_id wajib diisi");
        }

        if (isBlank(payload.getKodePtkpReq())) {
            throw new Exception("Baris " + excelRowNumber + ": kode_ptkp wajib diisi");
        }

        if (isBlank(payload.getNipReq())) {
            throw new Exception("Baris " + excelRowNumber + ": nip wajib diisi");
        }

        if (isBlank(payload.getNamaReq())) {
            throw new Exception("Baris " + excelRowNumber + ": nama wajib diisi");
        }

        if (isBlank(payload.getEmailReq())) {
            throw new Exception("Baris " + excelRowNumber + ": email wajib diisi");
        }

        if (isBlank(payload.getJabatanReq())) {
            throw new Exception("Baris " + excelRowNumber + ": jabatan wajib diisi");
        }

        if (payload.getTanggalMasukReq() == null) {
            throw new Exception("Baris " + excelRowNumber + ": tanggal_masuk wajib diisi");
        }

        if (isBlank(payload.getStatusKaryawanReq())) {
            throw new Exception("Baris " + excelRowNumber + ": status_karyawan wajib diisi");
        }

        try {
            validateNpwp(payload);
        } catch (Exception e) {
            throw new Exception("Baris " + excelRowNumber + ": " + e.getMessage());
        }
    }

    private void validateNpwp(KaryawanReq payload) throws Exception {
        if (resolvePunyaNpwp(payload.getPunyaNpwpReq()) && isBlank(payload.getNpwpReq())) {
            throw new Exception("NPWP wajib diisi jika karyawan memiliki NPWP");
        }
    }

    private void applyNpwpPayload(Karyawan karyawan, KaryawanReq payload) {
        boolean punyaNpwp = resolvePunyaNpwp(payload.getPunyaNpwpReq());
        karyawan.setPunyaNpwp(punyaNpwp);
        karyawan.setNpwp(punyaNpwp ? normalizeNullable(payload.getNpwpReq()) : null);
    }

    private Boolean resolvePunyaNpwp(Karyawan karyawan) {
        return resolvePunyaNpwp(karyawan.getPunyaNpwp());
    }

    private boolean resolvePunyaNpwp(Boolean punyaNpwp) {
        return punyaNpwp == null || Boolean.TRUE.equals(punyaNpwp);
    }

    private String normalizeNullable(String value) {
        if (isBlank(value)) {
            return null;
        }

        return value.trim();
    }
    //Membuat style header tebal.
    private CellStyle createHeaderStyle(Workbook workbook) {
        Font headerFont = workbook.createFont();
        headerFont.setBold(true);

        CellStyle headerStyle = workbook.createCellStyle();
        headerStyle.setFont(headerFont);

        return headerStyle;
    }
    // Menyesuaikan lebar kolom Excel.
    private void autoSizeColumns(Sheet sheet) {
        for (int i = 0; i < KARYAWAN_EXCEL_HEADERS.length; i++) {
            sheet.autoSizeColumn(i);
        }
    }
    //mengecek apakah satu baris Excel kosong.
    private boolean isBlankRow(Row row) {
        for (int i = 0; i < KARYAWAN_EXCEL_HEADERS.length; i++) {
            if (!isBlank(getStringCellValue(row.getCell(i)))) {
                return false;
            }
        }

        return true;
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }
    // Mengambil isi cell sebagai string.
    private String getStringCellValue(Cell cell) {
        if (cell == null) {
            return null;
        }

        if (cell.getCellType() == CellType.STRING) {
            return cell.getStringCellValue().trim();
        }

        if (cell.getCellType() == CellType.NUMERIC) {
            double value = cell.getNumericCellValue();
            if (value == Math.floor(value)) {
                return String.valueOf((long) value);
            }

            return String.valueOf(value);
        }

        if (cell.getCellType() == CellType.BOOLEAN) {
            return String.valueOf(cell.getBooleanCellValue());
        }

        return null;
    }
    // Mengambil isi cell sebagai angka integer.
    private Integer getIntegerCellValue(
            Cell cell,
            int rowIndex,
            String columnName
    ) throws Exception {
        String value = getStringCellValue(cell);
        if (isBlank(value)) {
            return null;
        }

        try {
            return Integer.valueOf(value);
        } catch (NumberFormatException e) {
            throw new Exception(
                    "Baris " + (rowIndex + 1) + ": " + columnName + " harus angka"
            );
        }
    }

    private LocalDate getLocalDateCellValue(Cell cell, int rowIndex) throws Exception {
        if (cell == null) {
            return null;
        }

        if (cell.getCellType() == CellType.NUMERIC && DateUtil.isCellDateFormatted(cell)) {
            return cell.getDateCellValue()
                    .toInstant()
                    .atZone(ZoneId.systemDefault())
                    .toLocalDate();
        }

        String value = getStringCellValue(cell);
        if (isBlank(value)) {
            return null;
        }

        try {
            return LocalDate.parse(value);
        } catch (Exception e) {
            throw new Exception(
                    "Baris " + (rowIndex + 1)
                            + ": tanggal_masuk harus format yyyy-MM-dd"
            );
        }
    }

    private Boolean getBooleanCellValue(Cell cell) {
        if (cell == null) {
            return true;
        }

        if (cell.getCellType() == CellType.BOOLEAN) {
            return cell.getBooleanCellValue();
        }

        String value = getStringCellValue(cell);
        if (isBlank(value)) {
            return true;
        }

        return value.equalsIgnoreCase("true")
                || value.equalsIgnoreCase("ya")
                || value.equals("1")
                || value.equalsIgnoreCase("aktif");
    }
    //mengambil data PTKP berdasarkan kode PTKP atau ID PTKP.
    private Ptkp getPtkpFromPayload(KaryawanReq payload) throws Exception {
        if (!isBlank(payload.getKodePtkpReq())) {
            String kodePtkp = payload.getKodePtkpReq().trim().toUpperCase();
            Ptkp ptkp = ptkpRepository.findByKodePtkp(kodePtkp).orElse(null);
            if (ptkp != null) {
                return ptkp;
            }

            throw new Exception("Data PTKP dengan kode " + kodePtkp + " tidak ditemukan");
        }

        if (payload.getPtkpIdReq() != null) {
            Ptkp ptkp = ptkpRepository.findById(payload.getPtkpIdReq()).orElse(null);
            if (ptkp != null) {
                return ptkp;
            }
        }

        throw new Exception("Kode PTKP wajib diisi");
    }
    //memastikan role KARYAWAN hanya bisa mengakses datanya sendiri.
    private void validateKaryawanUserAccess(Karyawan karyawan, Integer userId) {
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
        if (credentials instanceof Integer authenticatedUserId && authenticatedUserId.equals(userId)) {
            return;
        }

        if (karyawan.getEmail() != null && karyawan.getEmail().equalsIgnoreCase(auth.getName())) {
            return;
        }

        throw new AccessDeniedException("Karyawan hanya boleh mengakses data miliknya sendiri");
    }
}
