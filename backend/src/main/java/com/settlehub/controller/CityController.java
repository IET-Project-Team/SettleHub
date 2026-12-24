package com.settlehub.controller;

import com.settlehub.dto.CityDto;
import com.settlehub.repository.CityRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/cities")
public class CityController {

    private final CityRepository cityRepository;

    public CityController(CityRepository cityRepository) {
        this.cityRepository = cityRepository;
    }

    @GetMapping
    public List<CityDto> getActiveCities() {
        return cityRepository.findByActiveTrueOrderByIdAsc().stream()
                .map(c -> new CityDto(c.getId(), c.getCityName(), c.getStateName()))
                .toList();
    }
}
