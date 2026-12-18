
package com.banking_system.repository;

import com.banking_system.entity.Account;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AccountRepository extends JpaRepository<Account, Long> {

    Optional<Account> findByAccountNumber(String accountNumber);

    // Find accounts belonging to a specific user
    List<Account> findByOwner_Username(String username);
}
