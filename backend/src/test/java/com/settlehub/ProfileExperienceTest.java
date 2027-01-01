package com.settlehub;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.settlehub.entity.*;
import com.settlehub.repository.*;
import com.settlehub.security.JwtService;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.*;
import java.util.Map;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class ProfileExperienceTest {
    @Autowired MockMvc mvc;
    @Autowired UserRepository users;
    @Autowired CityRepository cities;
    @Autowired UserProfileRepository profiles;
    @Autowired ObjectMapper json;
    @Autowired JwtService jwt;
    @MockitoBean JavaMailSender mail;
    private static final String ME = "/api/profile/me";
    private static final String PHOTO = ME + "/photo";
    private String auth;

    @BeforeEach void setup() { auth = create("one@example.org"); }

    private String create(String email) {
        User user = new User();
        user.setName("Student");
        user.setEmail(email);
        user.setPasswordHash("unused");
        user.verifyEmail();
        users.save(user);
        UserProfile profile = new UserProfile();
        profile.setUser(user);
        profile.setCity(cities.findByCityNameIgnoreCase("Pune").orElseThrow());
        profile.setUserType(UserType.STUDENT);
        profiles.save(profile);
        return "Bearer " + jwt.generateToken(user);
    }

    @Test void profileProgressAndZeroBudgetSurviveReload() throws Exception {
        mvc.perform(get(ME).header("Authorization", auth))
                .andExpect(jsonPath("$.completion.percent").value(38))
                .andExpect(jsonPath("$.completion.missing[0]").value("preferredArea"));
        var city = cities.findByCityNameIgnoreCase("Mumbai").orElseThrow();
        var body = Map.of("cityId", city.getId(), "name", " Student ", "preferredArea", " Bandra ",
                "budgetMin", 0, "budgetMax", 8000, "bio", "   ");
        mvc.perform(put(ME).header("Authorization", auth).contentType("application/json")
                        .content(json.writeValueAsBytes(body)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.completion.completed").value(5));
        mvc.perform(get(ME).header("Authorization", auth)).andExpect(status().isOk())
                .andExpect(jsonPath("$.cityName").value("Mumbai"))
                .andExpect(jsonPath("$.preferredArea").value("Bandra"))
                .andExpect(jsonPath("$.budgetMin").value(0))
                .andExpect(jsonPath("$.completion.percent").value(63));
    }

    @Test void invalidEditsAreReportedByFieldWithoutSaving() throws Exception {
        var city = cities.findByCityNameIgnoreCase("Pune").orElseThrow();
        for (String field : new String[]{"name", "phone", "cityId", "budgetMin", "budgetMax", "bio"}) {
            Map<String,Object> body = new java.util.HashMap<>(Map.of("cityId", city.getId(), "name", "Changed", "budgetMin", 50));
            body.put(field, switch (field) {
                case "name" -> "  ";
                case "phone" -> "BAD";
                case "cityId" -> -1;
                case "budgetMin" -> -1;
                case "budgetMax" -> 40;
                default -> "b".repeat(501);
            });
            mvc.perform(put(ME).header("Authorization", auth).contentType("application/json")
                    .content(json.writeValueAsBytes(body))).andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.fields." + field).exists());
        }
        mvc.perform(get(ME).header("Authorization", auth)).andExpect(jsonPath("$.name").value("Student"));
    }

    @Test void photosArePrivateResizedAndRemovable() throws Exception {
        var bytes = new ByteArrayOutputStream();
        ImageIO.write(new BufferedImage(600, 400, BufferedImage.TYPE_INT_ARGB), "png", bytes);
        var photo = new MockMultipartFile("photo", "picture.png", "image/png", bytes.toByteArray());
        mvc.perform(get(PHOTO)).andExpect(status().isUnauthorized());
        mvc.perform(multipart(PHOTO).file(photo)).andExpect(status().isUnauthorized());
        mvc.perform(multipart(PHOTO).file(photo).header("Authorization", auth))
                .andExpect(status().isOk()).andExpect(content().contentType("image/jpeg"));
        try {
            mvc.perform(multipart(PHOTO).file(photo).header("Authorization", auth))
                    .andExpect(status().isOk());
            var result = mvc.perform(get(PHOTO).header("Authorization", auth)).andExpect(status().isOk()).andReturn();
            var image = ImageIO.read(new ByteArrayInputStream(result.getResponse().getContentAsByteArray()));
            assertEquals(320, image.getWidth());
            assertEquals(320, image.getHeight());
            mvc.perform(get(PHOTO).header("Authorization", create("two@example.org"))).andExpect(status().isNoContent());
        } finally {
            mvc.perform(delete(PHOTO).header("Authorization", auth)).andExpect(status().isNoContent());
        }
        mvc.perform(get(PHOTO).header("Authorization", auth)).andExpect(status().isNoContent());
    }

    @Test void rejectsNonImagesAndExcessSize() throws Exception {
        for (byte[] data : new byte[][]{new byte[]{1,2,3}, new byte[2097153]}) {
            var fake = new MockMultipartFile("photo", "fake.png", "image/png", data);
            mvc.perform(multipart(PHOTO).file(fake).header("Authorization", auth)).andExpect(status().isBadRequest());
        }
    }
}
