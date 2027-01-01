package com.settlehub.service;

import com.settlehub.exception.ProfileFieldException;

import com.settlehub.dto.AuthResponse;
import com.settlehub.dto.LoginRequest;
import com.settlehub.dto.RegisterRequest;
import com.settlehub.dto.UserSummaryDto;
import com.settlehub.entity.*;
import com.settlehub.repository.CityRepository;
import com.settlehub.repository.UserProfileRepository;
import com.settlehub.repository.UserRepository;
import com.settlehub.security.JwtService;
import com.settlehub.security.PasswordPolicy;
import com.settlehub.security.DemoAccounts;
import java.util.Locale;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final CityRepository cityRepository;
    private final UserProfileRepository profileRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final AccountSecurity accounts;

    public AuthService(
            UserRepository userRepository,
            CityRepository cityRepository,
            UserProfileRepository profileRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            AuthenticationManager authenticationManager, AccountSecurity accounts) {
        this.accounts = accounts;
        this.userRepository = userRepository;
        this.cityRepository = cityRepository;
        this.profileRepository = profileRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
    }

    @Transactional
    public void register(RegisterRequest request) {
        PasswordPolicy.validate(request.getPassword());
        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);
        if (request.getBudgetMin() != null && request.getBudgetMax() != null
                && request.getBudgetMin() > request.getBudgetMax()) {
            throw new ProfileFieldException("budgetMax", "Maximum budget must be at least the minimum.");
        }
        if (DemoAccounts.reserved(email) || userRepository.existsByEmailIgnoreCase(email)) {
            throw new IllegalArgumentException("Unable to register with these details");
        }

        // Prevent self-assigning ADMIN via public registration
        Role role = request.getRole() == Role.PROVIDER ? Role.PROVIDER : Role.USER;

        City city = resolveCity(request.getCityId());

        User user = new User();
        user.setName(request.getName().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone());
        user.setRole(role);
        user.setStatus(UserStatus.ACTIVE);
        user = userRepository.save(user);

        UserProfile profile = new UserProfile();
        profile.setUser(user);
        profile.setCity(city);
        profile.setUserType(request.getUserType() != null ? request.getUserType() : UserType.PROFESSIONAL);
        profile.setOccupation(request.getOccupation());
        profile.setPreferredArea(request.getPreferredArea());
        profile.setBudgetMin(request.getBudgetMin());
        profile.setBudgetMax(request.getBudgetMax());
        profileRepository.save(profile);

        accounts.invite(user);
    }

    @Transactional
    public java.util.Optional<AuthResponse> login(LoginRequest request) {
        if (!PasswordPolicy.fitsBcrypt(request.getPassword())) {
            throw new BadCredentialsException("Invalid email or password");
        }
        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);
        // Serialize sign-in with password replacement and one-use administrator challenges.
        var locked = userRepository.findLockedByEmailIgnoreCase(email);
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.getPassword())
        );

        User user = locked.orElseThrow(() -> new BadCredentialsException("Invalid email or password"));

        if (user.getStatus() == UserStatus.SUSPENDED) {
            throw new DisabledException("Account is suspended");
        }

        if (!user.isEmailVerified()) {
            throw new VerificationRequired();
        }
        if (user.getRole() == Role.ADMIN && !accounts.checkAdmin(user, request.getCode())) {
            return java.util.Optional.empty();
        }
        City city = profileRepository.findByUserId(user.getId())
                .map(UserProfile::getCity)
                .orElse(null);

        String token = jwtService.generateToken(user);
        return java.util.Optional.of(new AuthResponse(token, toSummary(user, city)));
    }

    public static class VerificationRequired extends RuntimeException {}

    private City resolveCity(Integer cityId) {
        if (cityId != null) {
            return cityRepository.findById(cityId).filter(City::isActive)
                    .orElseThrow(() -> new ProfileFieldException("cityId", "Choose an available city."));
        }
        return cityRepository.findByCityNameIgnoreCase("Pune").filter(City::isActive)
                .orElseGet(() -> cityRepository.findByActiveTrueOrderByIdAsc().stream().findFirst()
                        .orElseThrow(() -> new IllegalArgumentException("No active cities configured")));
    }

    private UserSummaryDto toSummary(User user, City city) {
        UserSummaryDto dto = new UserSummaryDto(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole(),
                user.getStatus(),
                city != null ? city.getId() : null,
                city != null ? city.getCityName() : null
        );
        if (user.getRole() == Role.PROVIDER) dto.setProviderReview(user.getProviderReview());
        return dto;
    }
}
