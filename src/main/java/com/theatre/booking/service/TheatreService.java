package com.theatre.booking.service;

import java.time.LocalDate;
import java.util.List;

import com.theatre.booking.dto.TheatreBookingDTO;

public interface TheatreService {
    TheatreBookingDTO createBooking(TheatreBookingDTO dto);
    List<TheatreBookingDTO> getAllBookings();
    TheatreBookingDTO getBookingById(Integer id);
    TheatreBookingDTO updateBooking(Integer id, TheatreBookingDTO dto);
    void deleteBooking(Integer id);
    List<TheatreBookingDTO> findByShowDate(LocalDate showDate);
    List<TheatreBookingDTO> findByMovieName(String movieName);
    List<TheatreBookingDTO> findByCustomerName(String customerName);
}
