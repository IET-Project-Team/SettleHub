package com.settlehub.service;

import com.settlehub.exception.ProfileFieldException;

import com.settlehub.dto.ProfileDto;
import com.settlehub.dto.UpdateProfileRequest;
import com.settlehub.entity.City;
import com.settlehub.entity.User;
import com.settlehub.entity.UserProfile;
import com.settlehub.repository.CityRepository;
import com.settlehub.repository.UserProfileRepository;
import com.settlehub.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProfileService {

    private final UserRepository userRepository;
    private final UserProfileRepository profileRepository;
    private final CityRepository cityRepository;

    public ProfileService(
            UserRepository userRepository,
            UserProfileRepository profileRepository,
            CityRepository cityRepository) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.cityRepository = cityRepository;
    }

    @Transactional(readOnly = true)
    public ProfileDto getMyProfile(String email) {
        User user = getUserByEmail(email);
        UserProfile profile = profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Profile not found"));
        return toDto(user, profile);
    }

    @Transactional
    public ProfileDto updateMyProfile(String email, UpdateProfileRequest request) {
        if (request.getBudgetMin() != null && request.getBudgetMax() != null
                && request.getBudgetMin() > request.getBudgetMax()) {
            throw new ProfileFieldException("budgetMax", "Maximum budget must be at least the minimum.");
        }

        User user = getUserByEmail(email);
        UserProfile profile = profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Profile not found"));
        City city = cityRepository.findById(request.getCityId()).filter(City::isActive)
                .orElseThrow(() -> new ProfileFieldException("cityId", "Choose an available city."));

        user.setName(request.getName().strip());
        if (request.getPhone() != null) {
            user.setPhone(request.getPhone().trim());
        }
        userRepository.save(user);

        profile.setCity(city);
        if (request.getUserType() != null) {
            profile.setUserType(request.getUserType());
        }
        profile.setOccupation(clean(request.getOccupation()));
        profile.setPreferredArea(clean(request.getPreferredArea()));
        profile.setBudgetMin(request.getBudgetMin());
        profile.setBudgetMax(request.getBudgetMax());
        profile.setBio(clean(request.getBio()));
        profile = profileRepository.save(profile);

        return toDto(user, profile);
    }

    private static String clean(String value) {
        return value == null || value.isBlank() ? null : value.strip();
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    private ProfileDto toDto(User user, UserProfile profile) {
        ProfileDto dto = new ProfileDto();
        dto.setUserId(user.getId());
        dto.setName(user.getName());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setRole(user.getRole());
        if (user.getRole() == com.settlehub.entity.Role.PROVIDER) dto.setProviderReview(user.getProviderReview());
        dto.setCityId(profile.getCity().getId());
        dto.setCityName(profile.getCity().getCityName());
        dto.setUserType(profile.getUserType());
        dto.setOccupation(profile.getOccupation());
        dto.setPreferredArea(profile.getPreferredArea());
        dto.setBudgetMin(profile.getBudgetMin());
        dto.setBudgetMax(profile.getBudgetMax());
        dto.setBio(profile.getBio());
        return dto;
    }
}
