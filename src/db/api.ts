// Books API
export const fetchBooks = async () => {
  const response = await fetch('/api/books');
  if (!response.ok) throw new Error('Failed to fetch books');
  return response.json();
};

export const fetchBookById = async (id: string) => {
  const response = await fetch(`/api/books/${id}`);
  if (!response.ok) throw new Error('Failed to fetch book');
  return response.json();
};

export const addBook = async (book: any) => {
  const response = await fetch('/api/books', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(book),
  });
  if (!response.ok) throw new Error('Failed to add book');
  return response.json();
};

export const updateBook = async (id: string, book: any) => {
  const response = await fetch(`/api/books/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(book),
  });
  if (!response.ok) throw new Error('Failed to update book');
  return response.json();
};

export const deleteBook = async (id: string) => {
  const response = await fetch(`/api/books/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete book');
  return response.json();
};

// Authors API
export const fetchAuthors = async () => {
  const response = await fetch('/api/authors');
  if (!response.ok) throw new Error('Failed to fetch authors');
  return response.json();
};

export const addAuthor = async (author: any) => {
  const response = await fetch('/api/authors', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(author),
  });
  if (!response.ok) throw new Error('Failed to add author');
  return response.json();
};

export const updateAuthor = async (id: string, author: any) => {
  const response = await fetch(`/api/authors/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(author),
  });
  if (!response.ok) throw new Error('Failed to update author');
  return response.json();
};

export const deleteAuthor = async (id: string) => {
  const response = await fetch(`/api/authors/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete author');
  return response.json();
};

// Categories API
export const fetchCategories = async () => {
  const response = await fetch('/api/categories');
  if (!response.ok) throw new Error('Failed to fetch categories');
  return response.json();
};

export const addCategory = async (category: any) => {
  const response = await fetch('/api/categories', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(category),
  });
  if (!response.ok) throw new Error('Failed to add category');
  return response.json();
};

export const updateCategory = async (id: string, category: any) => {
  const response = await fetch(`/api/categories/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(category),
  });
  if (!response.ok) throw new Error('Failed to update category');
  return response.json();
};

export const deleteCategory = async (id: string) => {
  const response = await fetch(`/api/categories/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete category');
  return response.json();
};

// Digital Resources API
export const fetchDigitalResources = async () => {
  const response = await fetch('/api/digital-resources');
  if (!response.ok) throw new Error('Failed to fetch digital resources');
  return response.json();
};

export const addDigitalResource = async (resource: any) => {
  const response = await fetch('/api/digital-resources', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(resource),
  });
  if (!response.ok) throw new Error('Failed to add digital resource');
  return response.json();
};

export const updateDigitalResource = async (id: string, resource: any) => {
  const response = await fetch(`/api/digital-resources/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(resource),
  });
  if (!response.ok) throw new Error('Failed to update digital resource');
  return response.json();
};

export const deleteDigitalResource = async (id: string) => {
  const response = await fetch(`/api/digital-resources/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete digital resource');
  return response.json();
};

// Reviews API
export const fetchReviews = async () => {
  const response = await fetch('/api/reviews');
  if (!response.ok) throw new Error('Failed to fetch reviews');
  return response.json();
};

export const addReview = async (review: any) => {
  const response = await fetch('/api/reviews', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(review),
  });
  if (!response.ok) throw new Error('Failed to add review');
  return response.json();
};

// Borrow Records API
export const fetchBorrowRecords = async () => {
  const response = await fetch('/api/borrow-records');
  if (!response.ok) throw new Error('Failed to fetch borrow records');
  return response.json();
};

export const addBorrowRecord = async (record: any) => {
  const response = await fetch('/api/borrow-records', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(record),
  });
  if (!response.ok) throw new Error('Failed to add borrow record');
  return response.json();
};

export const updateBorrowRecord = async (id: string, record: any) => {
  const response = await fetch(`/api/borrow-records/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(record),
  });
  if (!response.ok) throw new Error('Failed to update borrow record');
  return response.json();
};

// Trigger Seed
export const triggerSeedDatabase = async () => {
  const response = await fetch('/api/seed', { method: 'POST' });
  if (!response.ok) throw new Error('Failed to seed database');
  return response.json();
};

