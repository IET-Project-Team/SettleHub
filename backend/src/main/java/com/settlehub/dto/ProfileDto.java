package com.settlehub.dto;

import com.settlehub.entity.Role;
import com.settlehub.entity.UserType;

public class ProfileDto {
    private Long userId;
    private String name;
    private String providerReview;
    public String getProviderReview() { return providerReview; }
    public void setProviderReview(String value) { providerReview = value; }
    private String email;
    private String phone;
    private Role role;
    private Integer cityId;
    private String cityName;
    private UserType userType;
    private String occupation;
    private String preferredArea;
    private Integer budgetMin;
    private Integer budgetMax;
    private String bio;

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }

    public Integer getCityId() { return cityId; }
    public void setCityId(Integer cityId) { this.cityId = cityId; }

    public String getCityName() { return cityName; }
    public void setCityName(String cityName) { this.cityName = cityName; }

    public UserType getUserType() { return userType; }
    public void setUserType(UserType userType) { this.userType = userType; }

    public String getOccupation() { return occupation; }
    public void setOccupation(String occupation) { this.occupation = occupation; }

    public String getPreferredArea() { return preferredArea; }
    public void setPreferredArea(String preferredArea) { this.preferredArea = preferredArea; }

    public Integer getBudgetMin() { return budgetMin; }
    public void setBudgetMin(Integer budgetMin) { this.budgetMin = budgetMin; }

    public Integer getBudgetMax() { return budgetMax; }
    public void setBudgetMax(Integer budgetMax) { this.budgetMax = budgetMax; }

    public String getBio() { return bio; }
    public void setBio(String bio) { this.bio = bio; }
}
