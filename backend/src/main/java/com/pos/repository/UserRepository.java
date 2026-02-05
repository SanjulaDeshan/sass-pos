package com.pos.repository;

import com.pos.model.Store;
import com.pos.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface UserRepository extends JpaRepository<User, Long> {

    User findByEmail(String username);
    List<User> findByStore(Store store);
}
