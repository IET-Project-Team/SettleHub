package com.settlehub.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "cities")
public class City {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "city_id")
    private Integer id;

    @Column(name = "city_name", nullable = false, unique = true, length = 80)
    private String cityName;

    @Column(name = "state_name", nullable = false, length = 80)
    private String stateName;

    @Column(name = "is_active", nullable = false)
    private boolean active = true;

    public City() {}

    public City(String cityName, String stateName, boolean active) {
        this.cityName = cityName;
        this.stateName = stateName;
        this.active = active;
    }

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getCityName() { return cityName; }
    public void setCityName(String cityName) { this.cityName = cityName; }

    public String getStateName() { return stateName; }
    public void setStateName(String stateName) { this.stateName = stateName; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
