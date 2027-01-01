package com.settlehub.dto;

import com.settlehub.entity.Role;
import com.settlehub.entity.UserType;

public class ProfileDto {
    public record Completion(int completed, int total, int percent, java.util.List<String> missing) {}

    public Completion getCompletion() {
        var items = new java.util.LinkedHashMap<String, Boolean>();
        items.put("name", present(name));
        items.put("cityId", cityId != null);
        items.put("userType", userType != null);
        items.put("preferredArea", present(preferredArea));
        items.put("budget", budgetMin != null && budgetMax != null
                && budgetMin >= 0 && budgetMin <= budgetMax);
        items.put("occupation", present(occupation));
        items.put("phone", present(phone));
        items.put("bio", present(bio));
        var missing = items.keySet().stream().filter(key -> !items.get(key)).toList();
        int completed = items.size() - missing.size();
        return new Completion(completed, items.size(), Math.round(100f * completed / items.size()), missing);
    }

    private static boolean present(String value) {
        return value != null && !value.isBlank();
    }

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
