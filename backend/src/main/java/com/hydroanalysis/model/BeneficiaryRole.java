package com.hydroanalysis.model;

import com.hydroanalysis.exception.ValidationException;

/** The five kinds of users the system serves (matches the frontend labels). */
public enum BeneficiaryRole {
    HOUSEHOLD_OWNER("Household Owner"),
    APARTMENT_ADMINISTRATOR("Apartment Administrator"),
    PROPERTY_MANAGER("Property Manager"),
    SMALL_BUSINESS_OWNER("Small Business Owner"),
    WATER_SERVICE_PROVIDER("Water Service Provider");

    private final String label;

    BeneficiaryRole(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }

    public static BeneficiaryRole fromLabel(String text) {
        if (text != null) {
            for (BeneficiaryRole role : values()) {
                if (role.label.equalsIgnoreCase(text.trim()) || role.name().equalsIgnoreCase(text.trim())) {
                    return role;
                }
            }
        }
        throw new ValidationException("Unknown roleCategory: " + text);
    }
}
