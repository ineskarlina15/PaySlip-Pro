alter table if exists tbl_detail_pph21 drop constraint if exists tbl_slip_gaji;
alter table if exists tbl_slip_gaji drop constraint if exists tbl_karyawan;
alter table if exists tbl_slip_gaji drop constraint if exists tbl_periode_gaji;
alter table if exists tbl_laporan_arus_kas drop constraint if exists tbl_periode_gaji;
alter table if exists tbl_log_email drop constraint if exists tbl_slip_gaji;

alter table if exists tbl_detail_pph21
    alter column detail_pph21_id set not null;

alter table if exists tbl_laporan_arus_kas
    alter column laporan_arus_kas_id set not null;

alter table if exists tbl_log_email
    alter column log_email_id set not null;

do $$
begin
    if not exists (
        select 1
        from information_schema.columns
        where table_schema = 'public'
          and table_name = 'tbl_detail_pph21'
          and column_name = 'detail_pph21_id'
          and is_identity = 'YES'
    ) then
        alter table tbl_detail_pph21
            alter column detail_pph21_id add generated always as identity;
    end if;

    if not exists (
        select 1
        from information_schema.columns
        where table_schema = 'public'
          and table_name = 'tbl_laporan_arus_kas'
          and column_name = 'laporan_arus_kas_id'
          and is_identity = 'YES'
    ) then
        alter table tbl_laporan_arus_kas
            alter column laporan_arus_kas_id add generated always as identity;
    end if;

    if not exists (
        select 1
        from information_schema.columns
        where table_schema = 'public'
          and table_name = 'tbl_log_email'
          and column_name = 'log_email_id'
          and is_identity = 'YES'
    ) then
        alter table tbl_log_email
            alter column log_email_id add generated always as identity;
    end if;
end $$;

do $$
begin
    if not exists (select 1 from pg_constraint where conname = 'tbl_detail_pph21_pkey') then
        alter table tbl_detail_pph21
            add constraint tbl_detail_pph21_pkey primary key (detail_pph21_id);
    end if;

    if not exists (select 1 from pg_constraint where conname = 'tbl_slip_gaji_pkey') then
        alter table tbl_slip_gaji
            add constraint tbl_slip_gaji_pkey primary key (slip_gaji_id);
    end if;

    if not exists (select 1 from pg_constraint where conname = 'tbl_periode_gaji_pkey') then
        alter table tbl_periode_gaji
            add constraint tbl_periode_gaji_pkey primary key (periode_id);
    end if;

    if not exists (select 1 from pg_constraint where conname = 'tbl_karyawan_pkey') then
        alter table tbl_karyawan
            add constraint tbl_karyawan_pkey primary key (karyawan_id);
    end if;

    if not exists (select 1 from pg_constraint where conname = 'tbl_ptkp_pkey') then
        alter table tbl_ptkp
            add constraint tbl_ptkp_pkey primary key (ptkp_id);
    end if;

    if not exists (select 1 from pg_constraint where conname = 'tbl_laporan_arus_kas_pkey') then
        alter table tbl_laporan_arus_kas
            add constraint tbl_laporan_arus_kas_pkey primary key (laporan_arus_kas_id);
    end if;

    if not exists (select 1 from pg_constraint where conname = 'tbl_log_email_pkey') then
        alter table tbl_log_email
            add constraint tbl_log_email_pkey primary key (log_email_id);
    end if;
end $$;
