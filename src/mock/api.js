import Mock from 'mockjs';

// Mock the login request
Mock.mock('/nest-api/user/login', 'post', {
    "code": 200,
    "message": "success",
    "data": {
        "token": "mock-token-12345"
    }
});

// Mock any other API request
Mock.mock(RegExp('.*'), 'get', {
    "code": 200,
    "message": "success",
    "data": {}
});

Mock.mock(RegExp('.*'), 'post', {
    "code": 200,
    "message": "success",
    "data": {}
});