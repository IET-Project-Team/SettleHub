package com.settlehub.controller;

import com.settlehub.entity.*;
import com.settlehub.repository.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/providers")
@PreAuthorize("hasRole('ADMIN')")
public class ProviderReviewController {
    private final UserRepository users;
    public ProviderReviewController(UserRepository users) { this.users = users; }

    public record Applicant(Long id, String name, String email) {}
    public record Decision(@NotNull Boolean approved) {}

    @GetMapping
    public List<Applicant> pending() {
        return users.findTop50ByRoleAndEmailVerifiedTrueAndProviderReviewAndStatusOrderByIdAsc(
                Role.PROVIDER, "PENDING", UserStatus.ACTIVE).stream()
                .map(u -> new Applicant(u.getId(), u.getName(), u.getEmail())).toList();
    }

    @PutMapping("/{id}")
    @Transactional
    public void review(@PathVariable Long id, @Valid @RequestBody Decision decision) {
        User user = users.findLockedById(id)
                .filter(u -> u.getRole() == Role.PROVIDER && u.isEmailVerified()
                        && u.getStatus() == UserStatus.ACTIVE && "PENDING".equals(u.getProviderReview()))
                .orElseThrow(() -> new IllegalArgumentException("No pending application"));
        user.reviewProvider(decision.approved());
    }
}
