package com.settlehub.dto;

import com.settlehub.entity.Role;
import com.settlehub.entity.UserStatus;

public class UserSummaryDto {
    private Long id;
    private String name;
    private String providerReview;
    public String getProviderReview() { return providerReview; }
    public void setProviderReview(String value) { providerReview = value; }
    private String email;
    private String phone;
    private Role role;
    private UserStatus status;
    private Integer cityId;
    private String cityName;

    public UserSummaryDto() {}

    public UserSummaryDto(Long id, String name, String email, String phone, Role role, UserStatus status, Integer cityId, String cityName) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.role = role;
        this.status = status;
        this.cityId = cityId;
        this.cityName = cityName;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }

    public UserStatus getStatus() { return status; }
    public void setStatus(UserStatus status) { this.status = status; }

    public Integer getCityId() { return cityId; }
    public void setCityId(Integer cityId) { this.cityId = cityId; }

    public String getCityName() { return cityName; }
    public void setCityName(String cityName) { this.cityName = cityName; }
}
