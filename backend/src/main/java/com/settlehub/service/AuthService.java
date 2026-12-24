package com.settlehub.service;

import com.settlehub.dto.AuthResponse;
import com.settlehub.dto.LoginRequest;
import com.settlehub.dto.RegisterRequest;
import com.settlehub.dto.UserSummaryDto;
import com.settlehub.entity.*;
import com.settlehub.repository.CityRepository;
import com.settlehub.repository.UserProfileRepository;
import com.settlehub.repository.UserRepository;
import com.settlehub.security.JwtService;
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

    public AuthService(
            UserRepository userRepository,
            CityRepository cityRepository,
            UserProfileRepository profileRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            AuthenticationManager authenticationManager) {
        this.userRepository = userRepository;
        this.cityRepository = cityRepository;
        this.profileRepository = profileRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmailIgnoreCase(request.getEmail())) {
            throw new IllegalArgumentException("An account with this email already exists");
        }

        // Prevent self-assigning ADMIN via public registration
        Role role = request.getRole() == Role.PROVIDER ? Role.PROVIDER : Role.USER;

        City city = resolveCity(request.getCityId());

        User user = new User();
        user.setName(request.getName().trim());
        user.setEmail(request.getEmail().trim().toLowerCase());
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

        String token = jwtService.generateToken(user);
        return new AuthResponse(token, toSummary(user, city));
    }

    public AuthResponse login(LoginRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.getPassword())
        );

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password"));

        if (user.getStatus() == UserStatus.SUSPENDED) {
            throw new DisabledException("Account is suspended");
        }

        City city = profileRepository.findByUserId(user.getId())
                .map(UserProfile::getCity)
                .orElse(null);

        String token = jwtService.generateToken(user);
        return new AuthResponse(token, toSummary(user, city));
    }

    private City resolveCity(Integer cityId) {
        if (cityId != null) {
            return cityRepository.findById(cityId)
                    .orElseThrow(() -> new IllegalArgumentException("Selected city not found"));
        }
        return cityRepository.findByCityNameIgnoreCase("Pune")
                .orElseGet(() -> cityRepository.findByActiveTrueOrderByIdAsc().stream().findFirst()
                        .orElseThrow(() -> new IllegalArgumentException("No active cities configured")));
    }

    private UserSummaryDto toSummary(User user, City city) {
        return new UserSummaryDto(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole(),
                user.getStatus(),
                city != null ? city.getId() : null,
                city != null ? city.getCityName() : null
        );
    }
}
