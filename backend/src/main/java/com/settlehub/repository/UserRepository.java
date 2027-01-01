package com.settlehub.repository;

import com.settlehub.entity.User;
import com.settlehub.entity.Role;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmailIgnoreCase(String email);
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<User> findLockedByEmailIgnoreCase(String email);
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<User> findLockedByVerificationHash(String hash);
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<User> findLockedByResetHash(String hash);
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<User> findLockedById(Long id);
    List<User> findTop50ByRoleAndEmailVerifiedTrueAndProviderReviewAndStatusOrderByIdAsc(
            Role role, String review, com.settlehub.entity.UserStatus status);
    boolean existsByEmailIgnoreCase(String email);
}
