package com.settlehub.dto;

import com.settlehub.entity.Role;
import com.settlehub.entity.UserType;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class RegisterRequest {

    @NotBlank(message = "Name is required")
    @Size(max = 120)
    private String name;

    @NotBlank(message = "Email is required")
    @Email(message = "Enter a valid email address")
    @Size(max = 160)
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 15, max = 72, message = "Password must be at least 15 characters and at most 72 UTF-8 bytes")
    private String password;

    @Size(max = 20)
    @jakarta.validation.constraints.Pattern(regexp = "^$|^[+]?(?:[ ()-]*[0-9]){7,15}[ ()-]*$",
            message = "Use 7 to 15 digits, with an optional leading +")
    private String phone;

    private Role role = Role.USER;

    private Integer cityId;

    private UserType userType = UserType.PROFESSIONAL;

    @Size(max = 120)
    private String occupation;

    @Size(max = 120)
    private String preferredArea;

    @Min(0)
    private Integer budgetMin;
    @Min(0)
    private Integer budgetMax;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }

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
}
