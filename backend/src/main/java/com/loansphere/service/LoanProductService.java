package com.loansphere.service;

import com.loansphere.dto.LoanProductRequestDTO;
import com.loansphere.dto.LoanProductResponseDTO;
import com.loansphere.entity.LoanProduct;
import com.loansphere.repository.LoanProductRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;
import com.loansphere.exception.ResourceNotFoundException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

@Service
public class LoanProductService {

    private final LoanProductRepository loanProductRepository;

    public LoanProductService(LoanProductRepository loanProductRepository) {
        this.loanProductRepository = loanProductRepository;
    }

    @Transactional
    public LoanProductResponseDTO createLoanProduct(
            LoanProductRequestDTO requestDTO) {

        // Check whether product code already exists
        if (loanProductRepository.existsByProductCode(
                requestDTO.getProductCode())) {
            throw new IllegalArgumentException(
                    "Loan product code already exists");
        }

        // Validate loan amount range
        if (requestDTO.getMinLoanAmount()
                .compareTo(requestDTO.getMaxLoanAmount()) > 0) {
            throw new IllegalArgumentException(
                    "Minimum loan amount cannot exceed maximum loan amount");
        }

        // Validate tenure range
        if (requestDTO.getMinTenure() > requestDTO.getMaxTenure()) {
            throw new IllegalArgumentException(
                    "Minimum tenure cannot exceed maximum tenure");
        }

        // Convert Request DTO into Entity
        LoanProduct product = new LoanProduct();

        product.setProductName(requestDTO.getProductName());
        product.setProductCode(requestDTO.getProductCode());
        product.setDescription(requestDTO.getDescription());
        product.setMinLoanAmount(requestDTO.getMinLoanAmount());
        product.setMaxLoanAmount(requestDTO.getMaxLoanAmount());
        product.setInterestRate(requestDTO.getInterestRate());
        product.setMinTenure(requestDTO.getMinTenure());
        product.setMaxTenure(requestDTO.getMaxTenure());
        product.setProcessingFee(requestDTO.getProcessingFee());

        // Save Entity into database
        LoanProduct savedProduct = loanProductRepository.save(product);

        // Convert saved Entity into Response DTO
        LoanProductResponseDTO responseDTO = new LoanProductResponseDTO();

        responseDTO.setId(savedProduct.getId());
        responseDTO.setProductName(savedProduct.getProductName());
        responseDTO.setProductCode(savedProduct.getProductCode());
        responseDTO.setDescription(savedProduct.getDescription());
        responseDTO.setMinLoanAmount(savedProduct.getMinLoanAmount());
        responseDTO.setMaxLoanAmount(savedProduct.getMaxLoanAmount());
        responseDTO.setInterestRate(savedProduct.getInterestRate());
        responseDTO.setMinTenure(savedProduct.getMinTenure());
        responseDTO.setMaxTenure(savedProduct.getMaxTenure());
        responseDTO.setProcessingFee(savedProduct.getProcessingFee());
        responseDTO.setActive(savedProduct.isActive());
        responseDTO.setCreatedAt(savedProduct.getCreatedAt());
        responseDTO.setUpdatedAt(savedProduct.getUpdatedAt());

        return responseDTO;
    }

    public List<LoanProductResponseDTO> getAllLoanProducts() {

        List<LoanProduct> products = loanProductRepository.findAll();

        return products.stream()
                .map(product -> {
                    LoanProductResponseDTO responseDTO = new LoanProductResponseDTO();

                    responseDTO.setId(product.getId());
                    responseDTO.setProductName(product.getProductName());
                    responseDTO.setProductCode(product.getProductCode());
                    responseDTO.setDescription(product.getDescription());
                    responseDTO.setMinLoanAmount(product.getMinLoanAmount());
                    responseDTO.setMaxLoanAmount(product.getMaxLoanAmount());
                    responseDTO.setInterestRate(product.getInterestRate());
                    responseDTO.setMinTenure(product.getMinTenure());
                    responseDTO.setMaxTenure(product.getMaxTenure());
                    responseDTO.setProcessingFee(product.getProcessingFee());
                    responseDTO.setActive(product.isActive());
                    responseDTO.setCreatedAt(product.getCreatedAt());
                    responseDTO.setUpdatedAt(product.getUpdatedAt());

                    return responseDTO;
                })
                .collect(Collectors.toList());
    }

    public LoanProductResponseDTO getLoanProductById(Long id) {

        LoanProduct product = loanProductRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Loan product not found with id: " + id));

        LoanProductResponseDTO responseDTO = new LoanProductResponseDTO();

        responseDTO.setId(product.getId());
        responseDTO.setProductName(product.getProductName());
        responseDTO.setProductCode(product.getProductCode());
        responseDTO.setDescription(product.getDescription());
        responseDTO.setMinLoanAmount(product.getMinLoanAmount());
        responseDTO.setMaxLoanAmount(product.getMaxLoanAmount());
        responseDTO.setInterestRate(product.getInterestRate());
        responseDTO.setMinTenure(product.getMinTenure());
        responseDTO.setMaxTenure(product.getMaxTenure());
        responseDTO.setProcessingFee(product.getProcessingFee());
        responseDTO.setActive(product.isActive());
        responseDTO.setCreatedAt(product.getCreatedAt());
        responseDTO.setUpdatedAt(product.getUpdatedAt());

        return responseDTO;
    }

    @Transactional
    public LoanProductResponseDTO updateLoanProduct(
            Long id, LoanProductRequestDTO requestDTO) {

        LoanProduct product = loanProductRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Loan product not found with id: " + id));

        if (!product.getProductCode().equals(requestDTO.getProductCode())
                && loanProductRepository.existsByProductCode(
                        requestDTO.getProductCode())) {

            throw new IllegalArgumentException(
                    "Loan product code already exists");
        }

        if (requestDTO.getMinLoanAmount()
                .compareTo(requestDTO.getMaxLoanAmount()) > 0) {
            throw new IllegalArgumentException(
                    "Minimum loan amount cannot exceed maximum loan amount");
        }

        if (requestDTO.getMinTenure() > requestDTO.getMaxTenure()) {
            throw new IllegalArgumentException(
                    "Minimum tenure cannot exceed maximum tenure");
        }

        product.setProductName(requestDTO.getProductName());
        product.setProductCode(requestDTO.getProductCode());
        product.setDescription(requestDTO.getDescription());
        product.setMinLoanAmount(requestDTO.getMinLoanAmount());
        product.setMaxLoanAmount(requestDTO.getMaxLoanAmount());
        product.setInterestRate(requestDTO.getInterestRate());
        product.setMinTenure(requestDTO.getMinTenure());
        product.setMaxTenure(requestDTO.getMaxTenure());
        product.setProcessingFee(requestDTO.getProcessingFee());

        LoanProduct updatedProduct = loanProductRepository.save(product);

        LoanProductResponseDTO responseDTO = new LoanProductResponseDTO();

        responseDTO.setId(updatedProduct.getId());
        responseDTO.setProductName(updatedProduct.getProductName());
        responseDTO.setProductCode(updatedProduct.getProductCode());
        responseDTO.setDescription(updatedProduct.getDescription());
        responseDTO.setMinLoanAmount(updatedProduct.getMinLoanAmount());
        responseDTO.setMaxLoanAmount(updatedProduct.getMaxLoanAmount());
        responseDTO.setInterestRate(updatedProduct.getInterestRate());
        responseDTO.setMinTenure(updatedProduct.getMinTenure());
        responseDTO.setMaxTenure(updatedProduct.getMaxTenure());
        responseDTO.setProcessingFee(updatedProduct.getProcessingFee());
        responseDTO.setActive(updatedProduct.isActive());
        responseDTO.setCreatedAt(updatedProduct.getCreatedAt());
        responseDTO.setUpdatedAt(updatedProduct.getUpdatedAt());

        return responseDTO;
    }

    @Transactional
    public void deleteLoanProduct(Long id) {

        LoanProduct product = loanProductRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Loan product not found with id: " + id));

        loanProductRepository.delete(product);
    }

    @Transactional
    public LoanProductResponseDTO updateLoanProductStatus(
            Long id, boolean active) {

        LoanProduct product = loanProductRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Loan product not found with id: " + id));

        product.setActive(active);

        LoanProduct updatedProduct = loanProductRepository.save(product);

        LoanProductResponseDTO responseDTO = new LoanProductResponseDTO();

        responseDTO.setId(updatedProduct.getId());
        responseDTO.setProductName(updatedProduct.getProductName());
        responseDTO.setProductCode(updatedProduct.getProductCode());
        responseDTO.setDescription(updatedProduct.getDescription());
        responseDTO.setMinLoanAmount(updatedProduct.getMinLoanAmount());
        responseDTO.setMaxLoanAmount(updatedProduct.getMaxLoanAmount());
        responseDTO.setInterestRate(updatedProduct.getInterestRate());
        responseDTO.setMinTenure(updatedProduct.getMinTenure());
        responseDTO.setMaxTenure(updatedProduct.getMaxTenure());
        responseDTO.setProcessingFee(updatedProduct.getProcessingFee());
        responseDTO.setActive(updatedProduct.isActive());
        responseDTO.setCreatedAt(updatedProduct.getCreatedAt());
        responseDTO.setUpdatedAt(updatedProduct.getUpdatedAt());

        return responseDTO;
    }

    public List<LoanProductResponseDTO> searchLoanProducts(String keyword) {

        List<LoanProduct> products = loanProductRepository
                .findByProductNameContainingIgnoreCaseOrProductCodeContainingIgnoreCase(
                        keyword, keyword);

        return products.stream()
                .map(product -> {
                    LoanProductResponseDTO responseDTO = new LoanProductResponseDTO();

                    responseDTO.setId(product.getId());
                    responseDTO.setProductName(product.getProductName());
                    responseDTO.setProductCode(product.getProductCode());
                    responseDTO.setDescription(product.getDescription());
                    responseDTO.setMinLoanAmount(product.getMinLoanAmount());
                    responseDTO.setMaxLoanAmount(product.getMaxLoanAmount());
                    responseDTO.setInterestRate(product.getInterestRate());
                    responseDTO.setMinTenure(product.getMinTenure());
                    responseDTO.setMaxTenure(product.getMaxTenure());
                    responseDTO.setProcessingFee(product.getProcessingFee());
                    responseDTO.setActive(product.isActive());
                    responseDTO.setCreatedAt(product.getCreatedAt());
                    responseDTO.setUpdatedAt(product.getUpdatedAt());

                    return responseDTO;
                })
                .collect(Collectors.toList());
    }

    public Page<LoanProductResponseDTO> getAllLoanProducts(
            Pageable pageable) {

        Page<LoanProduct> products = loanProductRepository.findAll(pageable);

        return products.map(product -> {
            LoanProductResponseDTO responseDTO = new LoanProductResponseDTO();

            responseDTO.setId(product.getId());
            responseDTO.setProductName(product.getProductName());
            responseDTO.setProductCode(product.getProductCode());
            responseDTO.setDescription(product.getDescription());
            responseDTO.setMinLoanAmount(product.getMinLoanAmount());
            responseDTO.setMaxLoanAmount(product.getMaxLoanAmount());
            responseDTO.setInterestRate(product.getInterestRate());
            responseDTO.setMinTenure(product.getMinTenure());
            responseDTO.setMaxTenure(product.getMaxTenure());
            responseDTO.setProcessingFee(product.getProcessingFee());
            responseDTO.setActive(product.isActive());
            responseDTO.setCreatedAt(product.getCreatedAt());
            responseDTO.setUpdatedAt(product.getUpdatedAt());

            return responseDTO;
        });
    }

    public Page<LoanProductResponseDTO> getLoanProductsByStatus(
            boolean active, Pageable pageable) {

        return loanProductRepository.findByActive(active, pageable)
                .map(loanProduct -> {
                    LoanProductResponseDTO dto = new LoanProductResponseDTO();

                    dto.setId(loanProduct.getId());
                    dto.setProductName(loanProduct.getProductName());
                    dto.setProductCode(loanProduct.getProductCode());
                    dto.setDescription(loanProduct.getDescription());
                    dto.setMinLoanAmount(loanProduct.getMinLoanAmount());
                    dto.setMaxLoanAmount(loanProduct.getMaxLoanAmount());
                    dto.setInterestRate(loanProduct.getInterestRate());
                    dto.setMinTenure(loanProduct.getMinTenure());
                    dto.setMaxTenure(loanProduct.getMaxTenure());
                    dto.setProcessingFee(loanProduct.getProcessingFee());
                    dto.setActive(loanProduct.isActive());
                    dto.setCreatedAt(loanProduct.getCreatedAt());
                    dto.setUpdatedAt(loanProduct.getUpdatedAt());

                    return dto;
                });
    }

    public Page<LoanProductResponseDTO> searchLoanProductsByStatus(
            boolean active,
            String keyword,
            Pageable pageable) {

        return loanProductRepository
                .findByActiveAndProductNameContainingIgnoreCaseOrActiveAndProductCodeContainingIgnoreCase(
                        active,
                        keyword,
                        active,
                        keyword,
                        pageable)
                .map(loanProduct -> {
                    LoanProductResponseDTO dto = new LoanProductResponseDTO();

                    dto.setId(loanProduct.getId());
                    dto.setProductName(loanProduct.getProductName());
                    dto.setProductCode(loanProduct.getProductCode());
                    dto.setDescription(loanProduct.getDescription());
                    dto.setMinLoanAmount(loanProduct.getMinLoanAmount());
                    dto.setMaxLoanAmount(loanProduct.getMaxLoanAmount());
                    dto.setInterestRate(loanProduct.getInterestRate());
                    dto.setMinTenure(loanProduct.getMinTenure());
                    dto.setMaxTenure(loanProduct.getMaxTenure());
                    dto.setProcessingFee(loanProduct.getProcessingFee());
                    dto.setActive(loanProduct.isActive());
                    dto.setCreatedAt(loanProduct.getCreatedAt());
                    dto.setUpdatedAt(loanProduct.getUpdatedAt());

                    return dto;
                });
    }

}
