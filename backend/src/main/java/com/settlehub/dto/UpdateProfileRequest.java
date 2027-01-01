package com.settlehub.dto;

import com.settlehub.entity.UserType;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class UpdateProfileRequest {

    @jakarta.validation.constraints.NotBlank(message = "Enter your name")
    @Size(max = 120)
    private String name;

    @Size(max = 20)
    @jakarta.validation.constraints.Pattern(regexp = "^$|^[+]?(?:[ ()-]*[0-9]){7,15}[ ()-]*$",
            message = "Use 7 to 15 digits, with an optional leading +")
    private String phone;

    @NotNull(message = "City is required")
    private Integer cityId;

    private UserType userType;

    @Size(max = 120)
    private String occupation;

    @Size(max = 120)
    private String preferredArea;

    @Min(value = 0, message = "Minimum budget must be non-negative")
    private Integer budgetMin;

    @Min(value = 0, message = "Maximum budget must be non-negative")
    private Integer budgetMax;

    @Size(max = 500)
    private String bio;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public Integer getCityId() { return cityId; }
    public void setCityId(Integer cityId) { this.cityId = cityId; }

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
