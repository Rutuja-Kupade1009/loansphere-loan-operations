
package com.loansphere.controller;

import com.loansphere.dto.LoanProductRequestDTO;
import com.loansphere.dto.LoanProductResponseDTO;
import com.loansphere.service.LoanProductService;

import jakarta.validation.Valid;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

@RestController
@RequestMapping("/api/loan-products")
public class LoanProductController {

    private final LoanProductService loanProductService;

    public LoanProductController(LoanProductService loanProductService) {
        this.loanProductService = loanProductService;
    }

    // Create Loan Product
    @PostMapping
    public ResponseEntity<LoanProductResponseDTO> createLoanProduct(
            @Valid @RequestBody LoanProductRequestDTO requestDTO) {

        LoanProductResponseDTO response = loanProductService.createLoanProduct(requestDTO);

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    // Get Loan Product By ID
    @GetMapping("/{id}")
    public ResponseEntity<LoanProductResponseDTO> getLoanProductById(
            @PathVariable Long id) {

        LoanProductResponseDTO response = loanProductService.getLoanProductById(id);

        return ResponseEntity.ok(response);
    }

    // Update Loan Product
    @PutMapping("/{id}")
    public ResponseEntity<LoanProductResponseDTO> updateLoanProduct(
            @PathVariable Long id,
            @Valid @RequestBody LoanProductRequestDTO requestDTO) {

        LoanProductResponseDTO response = loanProductService.updateLoanProduct(id, requestDTO);

        return ResponseEntity.ok(response);
    }

    // Delete Loan Product
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteLoanProduct(
            @PathVariable Long id) {

        loanProductService.deleteLoanProduct(id);

        return ResponseEntity.noContent().build();
    }

    // Activate / Deactivate Loan Product
    @PatchMapping("/{id}/status")
    public ResponseEntity<LoanProductResponseDTO> updateLoanProductStatus(
            @PathVariable Long id,
            @RequestParam boolean active) {

        LoanProductResponseDTO response = loanProductService.updateLoanProductStatus(id, active);

        return ResponseEntity.ok(response);
    }

    // Search Loan Products
    @GetMapping("/search")
    public ResponseEntity<List<LoanProductResponseDTO>> searchLoanProducts(
            @RequestParam String keyword) {

        List<LoanProductResponseDTO> response = loanProductService.searchLoanProducts(keyword);

        return ResponseEntity.ok(response);
    }

    // Get All Loan Products with Pagination and Sorting
    @GetMapping
    public ResponseEntity<Page<LoanProductResponseDTO>> getAllLoanProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String direction) {

        if (page < 0 || size < 1 || size > 100) {
            throw new IllegalArgumentException("Invalid page or size");
        }

        if (!List.of("id", "productName", "productCode",
                "interestRate", "createdAt").contains(sortBy)) {
            throw new IllegalArgumentException("Invalid sort field");
        }

        Sort sort = direction.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);

        Page<LoanProductResponseDTO> response = loanProductService.getAllLoanProducts(pageable);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/filter")
    public ResponseEntity<Page<LoanProductResponseDTO>> getLoanProductsByStatus(
            @RequestParam boolean active,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String direction) {

        if (page < 0) {
            throw new IllegalArgumentException("Page cannot be negative.");
        }

        if (size < 1 || size > 100) {
            throw new IllegalArgumentException("Page size must be between 1 and 100.");
        }

        if (!List.of("id", "productName", "productCode",
                "interestRate", "createdAt").contains(sortBy)) {
            throw new IllegalArgumentException("Invalid sort field.");
        }

        if (!direction.equalsIgnoreCase("asc")
                && !direction.equalsIgnoreCase("desc")) {
            throw new IllegalArgumentException("Invalid sort direction.");
        }

        Sort sort = direction.equalsIgnoreCase("asc")
                ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();

        Pageable pageable = PageRequest.of(page, size, sort);

        return ResponseEntity.ok(
                loanProductService.getLoanProductsByStatus(active, pageable));
    }

    @GetMapping("/search-filter")
    public ResponseEntity<Page<LoanProductResponseDTO>> searchLoanProductsByStatus(
            @RequestParam boolean active,
            @RequestParam(defaultValue = "") String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String direction) {

        if (page < 0) {
            throw new IllegalArgumentException("Page cannot be negative.");
        }

        if (size < 1 || size > 100) {
            throw new IllegalArgumentException("Page size must be between 1 and 100.");
        }

        if (!List.of("id", "productName", "productCode",
                "interestRate", "createdAt").contains(sortBy)) {
            throw new IllegalArgumentException("Invalid sort field.");
        }

        if (!direction.equalsIgnoreCase("asc")
                && !direction.equalsIgnoreCase("desc")) {
            throw new IllegalArgumentException("Invalid sort direction.");
        }

        Sort sort = direction.equalsIgnoreCase("asc")
                ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();

        Pageable pageable = PageRequest.of(page, size, sort);

        Page<LoanProductResponseDTO> result = loanProductService.searchLoanProductsByStatus(
                active, keyword.trim(), pageable);

        return ResponseEntity.ok(result);
    }

}
