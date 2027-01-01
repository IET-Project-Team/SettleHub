package com.settlehub.config;

import com.settlehub.entity.City;
import com.settlehub.repository.CityRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@Order(1)
public class DataInitializer implements CommandLineRunner {
    private final CityRepository cityRepository;

    public DataInitializer(CityRepository cityRepository) {
        this.cityRepository = cityRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        ensureCity("Pune", "Maharashtra");
        ensureCity("Bengaluru", "Karnataka");
        ensureCity("Hyderabad", "Telangana");
        ensureCity("Mumbai", "Maharashtra");
    }

    private City ensureCity(String name, String state) {
        return cityRepository.findByCityNameIgnoreCase(name)
                .orElseGet(() -> cityRepository.save(new City(name, state, true)));
    }
}
