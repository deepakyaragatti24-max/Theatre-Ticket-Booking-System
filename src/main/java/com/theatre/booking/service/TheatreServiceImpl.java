package com.theatre.booking.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.theatre.booking.dto.TheatreBookingDTO;
import com.theatre.booking.entity.TheatreBooking;
import com.theatre.booking.repository.TheatreRepository;

@Service
@Transactional
public class TheatreServiceImpl implements TheatreService {
    private final TheatreRepository repository;

    public TheatreServiceImpl(TheatreRepository repository) {
        this.repository = repository;
    }

    @Override
    public TheatreBookingDTO createBooking(TheatreBookingDTO dto) {
        TheatreBooking booking = toEntity(dto);
        booking.setTotalAmount(calculateTotal(dto.getSeatsBooked(), dto.getUnitPrice()));
        return toDTO(repository.save(booking));
    }

    @Override
    @Transactional(readOnly = true)
    public List<TheatreBookingDTO> getAllBookings() {
        return repository.findAll().stream().map(this::toDTO).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public TheatreBookingDTO getBookingById(Integer id) {
        return toDTO(repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found: " + id)));
    }

    @Override
    public TheatreBookingDTO updateBooking(Integer id, TheatreBookingDTO dto) {
        TheatreBooking existing = repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found: " + id));
        existing.setCustomerName(dto.getCustomerName().trim());
        existing.setMovieName(dto.getMovieName().trim());
        existing.setShowDate(dto.getShowDate());
        existing.setShowTime(dto.getShowTime());
        existing.setSeatsBooked(dto.getSeatsBooked());
        existing.setUnitPrice(dto.getUnitPrice());
        existing.setTotalAmount(calculateTotal(dto.getSeatsBooked(), dto.getUnitPrice()));
        return toDTO(repository.save(existing));
    }

    @Override
    public void deleteBooking(Integer id) {
        if (!repository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found: " + id);
        }
        repository.deleteById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TheatreBookingDTO> findByShowDate(LocalDate date) {
        return repository.findByShowDate(date).stream().map(this::toDTO).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<TheatreBookingDTO> findByMovieName(String movieName) {
        return repository.findByMovieNameIgnoreCase(movieName.trim()).stream().map(this::toDTO).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<TheatreBookingDTO> findByCustomerName(String customerName) {
        return repository.findByCustomerNameIgnoreCase(customerName.trim()).stream().map(this::toDTO).toList();
    }

    private BigDecimal calculateTotal(Integer seats, BigDecimal price) {
        return price.multiply(BigDecimal.valueOf(seats)).setScale(2, java.math.RoundingMode.HALF_UP);
    }

    private TheatreBooking toEntity(TheatreBookingDTO dto) {
        TheatreBooking b = new TheatreBooking();
        b.setCustomerName(dto.getCustomerName().trim());
        b.setMovieName(dto.getMovieName().trim());
        b.setShowDate(dto.getShowDate());
        b.setShowTime(dto.getShowTime());
        b.setSeatsBooked(dto.getSeatsBooked());
        b.setUnitPrice(dto.getUnitPrice());
        return b;
    }

    private TheatreBookingDTO toDTO(TheatreBooking b) {
        TheatreBookingDTO dto = new TheatreBookingDTO();
        dto.setBookingId(b.getBookingId());
        dto.setCustomerName(b.getCustomerName());
        dto.setMovieName(b.getMovieName());
        dto.setShowDate(b.getShowDate());
        dto.setShowTime(b.getShowTime());
        dto.setSeatsBooked(b.getSeatsBooked());
        dto.setUnitPrice(b.getUnitPrice());
        dto.setTotalAmount(b.getTotalAmount());
        return dto;
    }
}
