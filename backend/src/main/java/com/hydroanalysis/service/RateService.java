package com.hydroanalysis.service;

import com.hydroanalysis.model.RateConfig;
import com.hydroanalysis.repository.RateConfigStore;

import java.util.Map;

/** Reads and updates the tariff and alert settings. */
public class RateService {

    private final RateConfigStore store;

    public RateService(RateConfigStore store) {
        this.store = store;
    }

    public RateConfig get() {
        return store.get();
    }

    /** Only the fields present in the request are changed. */
    public RateConfig update(Map<String, Object> changes) {
        return store.save(store.get().merge(changes));
    }

    public RateConfig resetToDefaults() {
        return store.save(RateConfig.defaults());
    }
}
