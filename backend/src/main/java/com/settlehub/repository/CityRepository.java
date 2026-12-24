package com.settlehub.repository;

import com.settlehub.entity.City;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CityRepository extends JpaRepository<City, Integer> {
    Optional<City> findByCityNameIgnoreCase(String cityName);
    List<City> findByActiveTrueOrderByIdAsc();
}
