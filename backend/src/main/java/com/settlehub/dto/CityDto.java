package com.settlehub.dto;

public class CityDto {
    private Integer id;
    private String cityName;
    private String stateName;

    public CityDto() {}

    public CityDto(Integer id, String cityName, String stateName) {
        this.id = id;
        this.cityName = cityName;
        this.stateName = stateName;
    }

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getCityName() { return cityName; }
    public void setCityName(String cityName) { this.cityName = cityName; }

    public String getStateName() { return stateName; }
    public void setStateName(String stateName) { this.stateName = stateName; }
}
