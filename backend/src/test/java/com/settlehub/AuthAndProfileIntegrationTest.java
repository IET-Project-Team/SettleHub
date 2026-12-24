package com.settlehub;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.settlehub.dto.LoginRequest;
import com.settlehub.dto.RegisterRequest;
import com.settlehub.dto.UpdateProfileRequest;
import com.settlehub.entity.Role;
import com.settlehub.entity.UserType;
import com.settlehub.repository.CityRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class AuthAndProfileIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private CityRepository cityRepository;

    @Test
    void citiesEndpointIsPublicAndSeeded() throws Exception {
        mockMvc.perform(get("/api/cities"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].cityName").value("Pune"))
                .andExpect(jsonPath("$.length()").value(4));
    }

    @Test
    void profileEndpointRejectsUnauthenticatedRequests() throws Exception {
        mockMvc.perform(get("/api/profile/me"))
                .andExpect(status().isForbidden());
    }

    @Test
    void registerLoginAndUpdateProfileFlow() throws Exception {
        Integer puneId = cityRepository.findByCityNameIgnoreCase("Pune").orElseThrow().getId();

        RegisterRequest reg = new RegisterRequest();
        reg.setName("Vikram Joshi");
        reg.setEmail("vikram.test@settlehub.in");
        reg.setPassword("Test@123");
        reg.setPhone("9876543210");
        reg.setRole(Role.ADMIN); // should be downgraded to USER on public register
        reg.setCityId(puneId);
        reg.setUserType(UserType.STUDENT);
        reg.setOccupation("Intern");
        reg.setPreferredArea("Wakad");
        reg.setBudgetMin(6000);
        reg.setBudgetMax(9000);

        MvcResult regResult = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(reg)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.user.role").value("USER"))
                .andExpect(jsonPath("$.user.cityName").value("Pune"))
                .andReturn();

        // Duplicate email should return 400
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(reg)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("An account with this email already exists"));

        // Login with same credentials
        LoginRequest login = new LoginRequest();
        login.setEmail("vikram.test@settlehub.in");
        login.setPassword("Test@123");

        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(login)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andReturn();

        JsonNode json = objectMapper.readTree(loginResult.getResponse().getContentAsString());
        String token = json.get("token").asText();

        // Fetch and update profile using JWT
        mockMvc.perform(get("/api/profile/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("vikram.test@settlehub.in"))
                .andExpect(jsonPath("$.preferredArea").value("Wakad"));

        UpdateProfileRequest update = new UpdateProfileRequest();
        update.setName("Vikram S. Joshi");
        update.setPhone("9999988888");
        update.setCityId(puneId);
        update.setUserType(UserType.PROFESSIONAL);
        update.setOccupation("Backend Engineer");
        update.setPreferredArea("Hinjewadi");
        update.setBudgetMin(8000);
        update.setBudgetMax(12000);
        update.setBio("Updated bio");

        mockMvc.perform(put("/api/profile/me")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(update)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Vikram S. Joshi"))
                .andExpect(jsonPath("$.preferredArea").value("Hinjewadi"))
                .andExpect(jsonPath("$.userType").value("PROFESSIONAL"));
    }

    @Test
    void seededDemoUserCanLogin() throws Exception {
        LoginRequest login = new LoginRequest();
        login.setEmail("aarav.it@settlehub.in");
        login.setPassword("User@123");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(login)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.name").value("Aarav Sharma"))
                .andExpect(jsonPath("$.user.cityName").value("Pune"));
    }
}
