import {
  test,
  expect,
  type APIRequestContext,
  type APIResponse,
} from '@playwright/test';


import { z } from 'zod';




function checkResponseStatus(
  response: APIResponse,
  expectedStatus: number
): void {
  expect(
    response.status(),
    `API request failed: ${response.url()}`
  ).toBe(expectedStatus);
}




function validateWithSchema<T extends z.ZodType>(
  schema: T,
  data: z.infer<T>
): z.infer<T> {
  // Validate the response using the Zod schema
  const validatedData = schema.safeParse(data);


  // Handle validation errors
  if (!validatedData.success) {
    const errorDetails = JSON.stringify(
      z.treeifyError(validatedData.error),
      null,
      2
    );


    throw new Error(`Validation failed: ${errorDetails}`);
  }


  return validatedData.data;
}




// Schema for a single user
const UserSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  username: z.string().min(1),
  email: z.email(),
});




// Schema for a single post
const PostSchema = z.object({
  id: z.number().int().positive(),
  title: z.string().min(1),
  body: z.string().min(1),
  userId: z.number().int().positive()
});




type Post = z.infer<typeof PostSchema>;

// Schema for an array of posts
const PostsSchema = PostSchema.array();

type Posts = z.infer<typeof PostsSchema>;


// Infer the User type from the schema
type User = z.infer<typeof UserSchema>;




// Schema for an array of users
const UsersSchema = UserSchema.array();


type Users = z.infer<typeof UsersSchema>;


// Schema for an empty response
const EmptyObjectSchema = z.object({}).strict();




async function getUsers(
  request: APIRequestContext
): Promise<Users> {
  const response = await request.get(
    'https://jsonplaceholder.typicode.com/users'
  );


  checkResponseStatus(response, 200);


  const users = await response.json();


  return validateWithSchema(UsersSchema, users);
}




async function getUserById(
  request: APIRequestContext,
  id: number
): Promise<User> {
  const response = await request.get(
    'https://jsonplaceholder.typicode.com/users',
    {
      params: { id }
    }
  );


  checkResponseStatus(response, 200);


  const users = await response.json();


  const validatedUsers = validateWithSchema(UsersSchema, users);


  const user = validatedUsers[0];


  if (!user) {
    throw new Error(`User with id ${id} not found`);
  }


  return user;
}




async function getPostById(
  request: APIRequestContext,
  id: number
): Promise<Post> {
  const response = await request.get(
    `https://jsonplaceholder.typicode.com/posts/${id}`
  );


  checkResponseStatus(response, 200);


  const post = await response.json();


  return validateWithSchema(PostSchema, post);
}




test('API returns users', async ({ request }) => {
  const users = await getUsers(request);


  expect(users).toHaveLength(10);
  expect(users[0].name).toBe('Leanne Graham');
});




test('API returns user by ID', async ({ request }) => {
  const user = await getUserById(request, 1);


  expect(user.id).toBe(1);
  expect(user.name).toBe('Leanne Graham');
});




test('getUserById throws an error for non-existent user', async ({ request }) => {
  await expect(
    getUserById(request, 9999)
  ).rejects.toThrow('User with id 9999 not found');
});




test('API returns 404 for non-existent user', async ({ request }) => {
  const wrongResponse = await request.get(
    'https://jsonplaceholder.typicode.com/users/9999'
  );


  checkResponseStatus(wrongResponse, 404);


  const wrongResponseBody = await wrongResponse.json();


  // Validate the response using Zod
  EmptyObjectSchema.parse(wrongResponseBody);
});




test('API creates a new post', async ({ request }) => {
  const title = `My first test ${Date.now()}`;

  const response = await request.post(
    'https://jsonplaceholder.typicode.com/posts',
    {
      data: {
        title,
        body: 'This is a test post',
        userId: 1,
      },
    }
  );


  // Check the HTTP status
  checkResponseStatus(response, 201);


  // Read the response body
  const responseBody = await response.json();


  // Validate the response using Zod
  const validatedBody = validateWithSchema(PostSchema, responseBody);


  // Assertions on validated data
  expect(validatedBody.title).toBe(title);
  expect(validatedBody.body).toBe('This is a test post');
  expect(validatedBody.userId).toBe(1);
});




test('Zod detects an invalid userId type in the POST response', async ({ request }) => {
  const response = await request.post(
    'https://jsonplaceholder.typicode.com/posts',
    {
      data: {
        title: 'My first test',
        body: 'This is a test post',
        userId: 'abc', // Invalid data type
      },
    }
  );


  // Check the HTTP status
  checkResponseStatus(response, 201);


  // Read the response body
  const responseBody = await response.json();


  // Validate the response using Zod
  const validatedBody = PostSchema.safeParse(responseBody);


  expect(validatedBody.success).toBe(false);

  if (!validatedBody.success) {
  expect(
    validatedBody.error.issues.some(
      error => error.path[0] === 'userId'
    )
  ).toBe(true);
}
});




test('Zod detects a missing userId in the POST response', async ({ request }) => {
  const response = await request.post(
    'https://jsonplaceholder.typicode.com/posts',
    {
      data: {
        title: 'My first test',
        body: 'This is a test post',
        // userId is missing
      },
    }
  );


  // Check the HTTP status
  checkResponseStatus(response, 201);


  // Read the response body
  const responseBody = await response.json();


  // Validate the response using Zod
  const validatedBody = PostSchema.safeParse(responseBody);


  expect(validatedBody.success).toBe(false);

  if (!validatedBody.success) {
  expect(
    validatedBody.error.issues.some(
      error => error.path[0] === 'userId'
    )
  ).toBe(true);
  }
});




test('Zod detects missing required fields in an empty POST response', async ({ request }) => {
  const response = await request.post(
    'https://jsonplaceholder.typicode.com/posts',
    {
      data: {
        // Empty request body
      },
    }
  );


  // Check the HTTP status
  checkResponseStatus(response, 201);


  // Read the response body
  const responseBody = await response.json();


  // Validate the response using Zod
  const validatedBody = PostSchema.safeParse(responseBody);

  expect(validatedBody.success).toBe(false);

  if (!validatedBody.success) {
  expect(
    ['title', 'body', 'userId'].every(
      field =>
        validatedBody.error.issues.some(
          error => error.path[0] === field
        )
    )
  ).toBe(true);
}
});




test('Zod detects a non-positive userId in the POST response', async ({ request }) => {
  const response = await request.post(
    'https://jsonplaceholder.typicode.com/posts',
    {
      data: {
        title: 'My first test',
        body: 'This is a test post',
        userId: 0, // Invalid userId value
      },
    }
  );


  // Check the HTTP status
  checkResponseStatus(response, 201);


  // Read the response body
  const responseBody = await response.json();


  // Validate the response using Zod
  const validatedBody = PostSchema.safeParse(responseBody);


  expect(validatedBody.success).toBe(false);

  if (!validatedBody.success) {
  expect(
    validatedBody.error.issues.some(
      error => error.path[0] === 'userId'
    )
  ).toBe(true);
  }
});


test('API updates a user', async ({ request }) => {
  const response = await request.put(
    'https://jsonplaceholder.typicode.com/users/1',
    {
      data: {
        id: 1,
        name: 'John Updated',
        username: 'johnny',
        email: 'john.updated@example.com'
      },
    }
  );


  // Check the HTTP status
  checkResponseStatus(response, 200);


  // Read the response body
  const responseUser = await response.json();


  // Validate the response using Zod
  const validatedUser = validateWithSchema(UserSchema, responseUser);

  // Assertions on validated data
  expect(validatedUser.id).toBe(1);
  expect(validatedUser.name).toBe('John Updated');
  expect(validatedUser.username).toBe('johnny');
  expect(validatedUser.email).toBe('john.updated@example.com');
});




test('API updates selected properties of a user', async ({ request }) => {
  const response = await request.patch(
    'https://jsonplaceholder.typicode.com/users/1',
    {
      data: {
        email: 'john.updatedByPatch@example.com'
      },
    }
  );


  // Check the HTTP status
  checkResponseStatus(response, 200);


  // Read the response body
  const responseUser = await response.json();


  // Validate the response using Zod
  const validatedUser = validateWithSchema(UserSchema, responseUser);


  // Assertions on validated data
  expect(validatedUser.id).toBe(1);
  expect(validatedUser.name).toBe('Leanne Graham');
  expect(validatedUser.username).toBe('Bret');
  expect(validatedUser.email).toBe('john.updatedByPatch@example.com');
});




test('API deletes a user', async ({ request }) => {
  const emptyResponse = await request.delete(
    'https://jsonplaceholder.typicode.com/users/1'
  );


  // Check the HTTP status
  checkResponseStatus(emptyResponse, 200);


  const emptyResponseBody = await emptyResponse.json();


  EmptyObjectSchema.parse(emptyResponseBody);
});




test('API returns JSON content type', async ({ request }) => {
  const url = 'https://jsonplaceholder.typicode.com/users';


  const response = await request.get(url, {
    headers: {
      'Accept': 'application/json'
    }
  });


  // Check the HTTP status
  checkResponseStatus(response, 200);


  // Get the response headers
  const headers = response.headers();


  // Get the specific header
  const contentType = headers['content-type'];


  // Check the response format
  expect(contentType).toContain('application/json');
});




test('API receives request with JSON content type', async ({ request }) => {
  const url = 'https://httpbin.org/post';


  const response = await request.post(url, {
    headers: {
      'Content-Type': 'application/json'
    },
    data: {
      name: 'John',
      username: 'Smith',
      email: 'John.Smith@o2.com'
    }
  });


  // Check the HTTP status
  checkResponseStatus(response, 200);


  // Read the response body
  const responseBody = await response.json();


  // Get the specific header
  const contentType = responseBody.headers['Content-Type'];


  // Check the Content-Type of the sent request
  expect(contentType).toContain('application/json');


  // Check the response data
  expect(responseBody.json.name).toBe('John');
});




test('API returns posts filtered by user ID', async ({ request }) => {
  const url = 'https://jsonplaceholder.typicode.com/posts';


  const response = await request.get(url, {
    params: {
      userId: 1
    }
  });


  // Check the HTTP status
  checkResponseStatus(response, 200);


  // Read the response body
  const posts = await response.json();


  const validatedPosts = validateWithSchema(PostsSchema, posts);

  // Check if the array is not empty
 expect(validatedPosts.length).toBeGreaterThan(0);


  // Check if every post belongs to the user with ID 1
  expect(
    validatedPosts.every(post => post.userId === 1)
  ).toBe(true);

  const ids = validatedPosts.map(post => post.id);
  const uniqueIds = new Set(ids);


  expect(ids.length).toBe(uniqueIds.size);
});


test('API returns a specific post by ID', async ({ request }) => {
  const post = await getPostById(request, 5);


  expect(post.id).toBe(5);
  expect(post.userId).toBe(1);
  expect(post.title).toBe('nesciunt quas odio');
});




test('API returns an empty object for a non-existent post', async ({ request }) => {
  const url = 'https://jsonplaceholder.typicode.com/posts/9999';


  const response = await request.get(url);


  // Check the HTTP status
  checkResponseStatus(response, 404);


  // Read the response body
  const responseBody = await response.json();


  // Check if the response body is an empty object
  expect(responseBody).toEqual({});
});