alter table if exists tbl_karyawan
    add column if not exists punya_npwp boolean not null default true;

alter table if exists tbl_karyawan
    alter column npwp drop not null;

update tbl_karyawan
set punya_npwp = true
where punya_npwp is null;
