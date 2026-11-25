package com.hydroanalysis.repository;

import com.hydroanalysis.model.BaseEntity;

import java.util.List;
import java.util.Optional;
import java.util.function.Predicate;

/** ABSTRACTION: services depend on this interface, not on how data is stored. */
public interface Repository<T extends BaseEntity> {

    List<T> findAll();

    Optional<T> findById(String id);

    T save(T entity);

    boolean deleteById(String id);

    int deleteIf(Predicate<T> condition);

    void replaceAll(List<T> entities);
}
