package com.example.auth_gateway_service.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.example.auth_gateway_service.entity.Role;
import com.example.auth_gateway_service.entity.User;
import com.example.auth_gateway_service.repository.RoleRepository;
import com.example.auth_gateway_service.repository.UserRepository;

@Component
public class DataInitializer implements CommandLineRunner{
    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(
            RoleRepository roleRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.roleRepository = roleRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args){
        try{
            Role superAdminRole = createRoleIfNotExists("SUPER_ADMIN", "Super Administrator");
            Role financeRole = createRoleIfNotExists("FINANCE", "Finance");
            Role karyawanRole = createRoleIfNotExists("KARYAWAN", "Karyawan");

            if (!userRepository.existsByUsername("admin")) {
                User admin = new User();
                admin.setUsername("admin");
                admin.setEmail("admin@payslippro.com");
                admin.setPassword(passwordEncoder.encode("admin123"));
                admin.setRole(superAdminRole);
                admin.setIsActive(true);

                userRepository.save(admin);

                System.out.println("Default SUPER_ADMIN berhasil dibuat.");
            } else {
                System.out.println("Default SUPER_ADMIN sudah ada.");
            }

            createUserIfNotExists("finance", "finance@payslippro.com", "finance123", financeRole);
            System.out.println("Default KARYAWAN tidak dibuat otomatis. Buat user karyawan sesuai data karyawan payroll.");
            
        }catch (Exception e){
            System.out.println("Error DataInitializer: " + e.getMessage());
            e.printStackTrace();        }
    }

    // Method ini digunakan supaya pembuatan role tidak berulang.
    private Role createRoleIfNotExists(String roleCode, String roleName) {
        Role role = roleRepository.findByRoleCode(roleCode).orElse(null);

        if (role == null) {
            role = new Role();
            role.setRoleCode(roleCode);
            role.setRoleName(roleName);
            role.setIsActive(true);
            roleRepository.save(role);
        }

        return role;
    }
    //Method ini digunakan untuk membuat user default agar tidak mengulang kode.
    private void createUserIfNotExists(String username, String email, String password, Role role) {
        if (!userRepository.existsByUsername(username)) {
            User user = new User();
            user.setUsername(username);
            user.setEmail(email);
            user.setPassword(passwordEncoder.encode(password));
            user.setRole(role);
            user.setIsActive(true);

            userRepository.save(user);

            System.out.println("Default user " + username + " berhasil dibuat.");
        } else {
            System.out.println("Default user " + username + " sudah ada.");
        }
    }
}

/*> DataInitializer digunakan untuk membuat data awal saat auth
  > service dijalankan. File ini otomatis memastikan role
  > SUPER_ADMIN, FINANCE, dan KARYAWAN tersedia di database. Selain
  > itu, file ini juga membuat user default admin dan finance jika
  > belum ada. Password user default dienkripsi menggunakan
  > PasswordEncoder, sehingga tidak disimpan dalam bentuk plain text.
 */