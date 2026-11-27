import { z } from 'zod';

import {
  test,
  expect,
} from '@playwright/test';


// Schema for a room booking
const BookingSchema = z.object({
  firstname: z.string().min(1),
  lastname: z.string().min(1),
  totalprice: z.number().int().positive(),
  depositpaid: z.boolean(),
  bookingdates: z.object({
    checkin: z.string().min(1),
    checkout: z.string().min(1)
  }),
  additionalneeds: z.string().min(1)
});

// Infer the Booking type from the schema
type Booking = z.infer<typeof BookingSchema>;


// Schema for the API response
const BookingResponseSchema = z.object({
  bookingid: z.number().int().positive(),
  booking: BookingSchema
});


const bookingData: Booking = {
  firstname: 'Jim',
  lastname: 'Brown',
  totalprice: 111,
  depositpaid: true,
  bookingdates: {
    checkin: '2026-12-01',
    checkout: '2026-12-05'
  },
  additionalneeds: 'Breakfast'
};

    // Validate the response using Zod
    const AuthResponseSchema = z.object({
        token: z.string().min(1)
    });


test('API creates a new booking', async ({ request }) => {
    // Authenticate to get a token
    const authResponse = await request.post(
    'https://restful-booker.herokuapp.com/auth',
        {
            data: {
            username: 'admin',
            password: 'password123'
            }
        }
        );

    // Check the HTTP status
    expect(authResponse.status()).toBe(200);

    // Read the response body
    const authResponseBody = await authResponse.json();

    const validatedAuthResponse = AuthResponseSchema.parse(authResponseBody);

    let bookingId: number | undefined;
    try {
        const response = await request.post(
            'https://restful-booker.herokuapp.com/booking',
            {
            data: bookingData
            }
        );

        // Check the HTTP status
        expect(response.status()).toBe(200);

        // Read the response body
        const responseBody = await response.json();

        // Validate the response using Zod
        const validatedResponse = BookingResponseSchema.parse(responseBody);

        // Assertions on validated data
        expect(validatedResponse.booking).toEqual(bookingData);
        expect(validatedResponse.bookingid).toBeGreaterThan(0);
        bookingId = validatedResponse.bookingid;
        const checkResponse = await request.get(
        `https://restful-booker.herokuapp.com/booking/${validatedResponse.bookingid}`
        );

        // Check the HTTP status
        expect(checkResponse.status()).toBe(200);

        // Read the response body
        const checkResponseBody = await checkResponse.json();

        // Validate the response using Zod
        const validatedCheckResponse = BookingSchema.parse(checkResponseBody);

        // Assertions on validated data
        expect(validatedCheckResponse).toEqual(bookingData);

    }
    finally {
        if (bookingId !== undefined) {
            // Delete the booking using the token
            const deleteResponse = await request.delete(
            `https://restful-booker.herokuapp.com/booking/${bookingId}`,
            {
                headers: {
                'Cookie': `token=${validatedAuthResponse.token}`
                }
            }
            );

            // Check the HTTP status
            expect(deleteResponse.status()).toBe(201);

            // Verify the booking has been deleted
            const verifyDeleteResponse = await request.get(
            `https://restful-booker.herokuapp.com/booking/${bookingId}`
            );

            // Check the HTTP status
            expect(verifyDeleteResponse.status()).toBe(404);
        }
    }
});

test('API returns 404 for a non-existing booking', async ({ request }) => {
  const response = await request.get(
    'https://restful-booker.herokuapp.com/booking/999999999'
  );


  expect(response.status()).toBe(404);
});