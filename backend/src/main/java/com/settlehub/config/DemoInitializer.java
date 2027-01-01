package com.settlehub.config;

import com.settlehub.entity.*;
import com.settlehub.security.PasswordPolicy;
import com.settlehub.security.DemoAccounts;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.beans.factory.annotation.Value;
import com.settlehub.repository.CityRepository;
import com.settlehub.repository.UserProfileRepository;
import com.settlehub.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@Profile("dev & demo & !prod")
@Order(2)
public class DemoInitializer implements CommandLineRunner {

    @Value("${DEMO_PASSWORD}")
    private String demoPassword;

    private final CityRepository cityRepository;
    private final UserRepository userRepository;
    private final UserProfileRepository profileRepository;
    private final PasswordEncoder passwordEncoder;

    public DemoInitializer(
            CityRepository cityRepository,
            UserRepository userRepository,
            UserProfileRepository profileRepository,
            PasswordEncoder passwordEncoder) {
        this.cityRepository = cityRepository;
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        PasswordPolicy.validate(demoPassword);
        City pune = cityRepository.findByCityNameIgnoreCase("Pune").orElseThrow();
        ensureUser("SettleHub Admin", DemoAccounts.EMAILS.get(0), demoPassword, "9800000001",
                Role.ADMIN, pune, UserType.PROFESSIONAL, "Platform Admin", "All Areas", null, null,
                "SettleHub moderation administrator account.");

        ensureUser("Rajesh Kulkarni", DemoAccounts.EMAILS.get(1), demoPassword, "9822001101",
                Role.PROVIDER, pune, UserType.PROFESSIONAL, "PG Owner & Seller", "Hinjewadi", null, null,
                "Verified PG owner in Hinjewadi Phase 2.");

        ensureUser("Sneha Deshmukh", DemoAccounts.EMAILS.get(2), demoPassword, "9822001102",
                Role.PROVIDER, pune, UserType.PROFESSIONAL, "Property Owner", "Baner", null, null,
                "Offering furnished rooms and PG spaces in Baner & Wakad.");

        ensureUser("Aarav Sharma", DemoAccounts.EMAILS.get(3), demoPassword, "9890002201",
                Role.USER, pune, UserType.PROFESSIONAL, "Software Engineer", "Hinjewadi", 7000, 9500,
                "Newly relocated IT employee looking for a clean PG and roommate near Phase 1.");

        ensureUser("Priya Nair", DemoAccounts.EMAILS.get(4), demoPassword, "9890002202",
                Role.USER, pune, UserType.PROFESSIONAL, "Java Developer", "Hinjewadi", 7500, 10000,
                "Working in Hinjewadi IT Park, vegetarian, early sleeper.");

        ensureUser("Rohan Patil", DemoAccounts.EMAILS.get(5), demoPassword, "9890002203",
                Role.USER, pune, UserType.STUDENT, "CDAC Student", "Kharadi", 5000, 7000,
                "Relocated to Pune for studies, looking for budget accommodation and a move-out bundle.");
    }

    private void ensureUser(
            String name, String email, String rawPassword, String phone,
            Role role, City city, UserType userType, String occupation,
            String preferredArea, Integer budgetMin, Integer budgetMax, String bio) {

        var existing = userRepository.findByEmailIgnoreCase(email);
        if (existing.isPresent()) {
            existing.get().verifyEmail();
            return;
        }
        User user = new User();
        user.verifyEmail();
        user.setName(name);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(rawPassword));
        user.setPhone(phone);
        user.setRole(role);
        user.setStatus(UserStatus.ACTIVE);
        user = userRepository.save(user);

        UserProfile profile = new UserProfile();
        profile.setUser(user);
        profile.setCity(city);
        profile.setUserType(userType);
        profile.setOccupation(occupation);
        profile.setPreferredArea(preferredArea);
        profile.setBudgetMin(budgetMin);
        profile.setBudgetMax(budgetMax);
        profile.setBio(bio);
        profileRepository.save(profile);
    }
}
