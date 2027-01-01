package com.settlehub.controller;

import com.settlehub.dto.ProfileDto;
import com.settlehub.dto.UpdateProfileRequest;
import com.settlehub.service.ProfileService;
import jakarta.validation.Valid;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import io.jsonwebtoken.Claims;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    private final ProfileService profileService;

    public ProfileController(ProfileService profileService) {
        this.profileService = profileService;
    }

    @GetMapping("/me")
    public ProfileDto getMyProfile(Authentication authentication, HttpServletRequest request,
                                   HttpServletResponse response) {
        if (request.getAttribute(Claims.class.getName()) instanceof Claims claims) {
            response.setDateHeader("X-Session-Expires", claims.getExpiration().getTime());
        }
        return profileService.getMyProfile(authentication.getName());
    }

    @PutMapping("/me")
    public ProfileDto updateMyProfile(
            Authentication authentication,
            @Valid @RequestBody UpdateProfileRequest request) {
        return profileService.updateMyProfile(authentication.getName(), request);
    }
}
