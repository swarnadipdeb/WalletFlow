# 🚀 Deployment Guide

This document provides detailed instructions to deploy the **Expense Tracker Backend Services** and the **Mobile Application**.  
There are two supported deployment methods for backend:  

1. **Local Deployment using Docker & Docker Compose**  
2. **Cloud Deployment on AWS using AWS CDK**  
3. **Mobile App Deployment**

---

## 📑 Table of Contents
- [1️⃣ Local Deployment (Docker & Docker Compose)](#1️⃣-local-deployment-docker--docker-compose)
- [2️⃣ Cloud Deployment (AWS CDK + ECS Fargate)](#2️⃣-cloud-deployment-aws-cdk--ecs-fargate)
- [3️⃣ Mobile App Deployment](#3️⃣-mobile-app-deployment)

---

## 1️⃣ Local Deployment (Docker & Docker Compose)

### Prerequisites
- Install [Docker](https://docs.docker.com/get-docker/)  
- Install [Docker Compose](https://docs.docker.com/compose/install/)
- LLM API KEY(Recommened OPENAI API KEY)

### Steps

#### Step 1: Start Dependencies
Navigate to the project root directory and run:

```bash
docker-compose -f dependencies-compose.yml up -d
```

This will pull and start the following containers:
- **MySQL** → `PORT 3306`
- **Zookeeper** → `PORT 2181`
- **Kafka** → `PORT 9092`

#### Step 2: Create Databases
Once the dependencies are running, access the MySQL container:

- On **Windows**:
  ```bash
  docker exec -it <mysql-container-name-or-id> /bin/bash
  ```

- On **Linux/macOS**:
  ```bash
  docker exec -it <mysql-container-name-or-id> sh
  ```

Log in to MySQL:
```bash
mysql -u root -p
```
Password:  
```
PASSWORD
```

Create the required databases:
```sql
create database authservice;
create database userservice;
create database expenseservice;
```

Exit the container after creating databases.

#### Step 3: Start Backend Services

open your `docker-compose.yml` file and add your API key here

![docker-API-marker](./img/docker-API-marker.png)

Now, build and run the backend services:

```bash
docker-compose -f docker-compose.yml up -d
```

This will start the following services:
- **AuthService** → `PORT 9898`
- **UserService** → `PORT 9810`
- **DataScienceService** → `PORT 8010`
- **ExpenseService** → `PORT 9820`

✅ At this point, all services are up and running locally.

#### Step 4: Stop Services
To stop all services:
```bash
docker-compose -f dependencies-compose.yml down
docker-compose -f docker-compose.yml down
```

---

## 2️⃣ Cloud Deployment (AWS CDK + ECS Fargate)

### Prerequisites
- An AWS account  
- [AWS CLI installed](https://docs.aws.amazon.com/cli/latest/userguide/install-cliv2.html)  
- [Node.js & NPM installed](https://nodejs.org/)  
- [AWS CDK installed](https://docs.aws.amazon.com/cdk/latest/guide/getting_started.html)
- LLM API KEY(Recommened OPENAI API KEY)

### Steps

#### Step 1: Configure AWS
Create an IAM user with **Administrator Access** and retrieve the **Access Key & Secret Key**.  

Configure AWS CLI:
```bash
aws configure
```

#### Step 2: Install Dependencies
Navigate to the `aws-cdk/` folder and run:
```bash
npm install
```

#### Step 3: Deploy Stacks
Deploy the infrastructure and services in order:

1. **VPC Setup**
   ```bash
   cdk deploy AwsCdkStack
   ```

2. **Database & Kafka Setup**
   ```bash
   cdk deploy ExpenseTrackerServices
   ```

   After deployment, create databases inside MySQL:

   - Run ECS execute command:
     ```bash
     aws ecs execute-command        --cluster <YourMysqlClusterName>        --task <YourMysqlContainerTaskArn>        --container MySQLContainer        --command "bash" --interactive
     ```
     You can use **sudo** in case of mac or linux

   - Log in to MySQL:
     ```bash
     mysql -u root -p
     ```
     Password:  
     ```
     PASSWORD
     ```

   - Create databases and grant permissions:
     ```sql
     create database authservice;
     create database userservice;
     create database expenseservice;

     GRANT ALL PRIVILEGES ON *.* TO 'root'@'%';
     GRANT ALL PRIVILEGES ON authservice.* TO 'user'@'%';
     GRANT ALL PRIVILEGES ON userservice.* TO 'user'@'%';
     GRANT ALL PRIVILEGES ON expenseservice.* TO 'user'@'%';
     ```

   - Exit the container.

3. **Microservices Deployment**
   Open ExpenseBackendServices.ts following this path from root project `\aws-cdk\libs` and add your API key here

   ![aws-API-marker](./img/aws-API-marker.png)

   Then run this
   
   ```bash
   cdk deploy ExpenseBackendServices
   ```

#### Step 4: Access Services
- Go to the AWS Console → **Load Balancers**  
- Find the **Kong Load Balancer**  
- Copy the **DNS Name**  
- Use it to call microservice endpoints, e.g.:  
  ```
  http://<load-balancer-dns>/user/v1/getUser
  ```

---

## 3️⃣ Mobile App Deployment

### Prerequisites
- [Node.js](https://nodejs.org/) installed  
- [Yarn](https://classic.yarnpkg.com/en/docs/install) installed  
- React Native CLI Configured Correctly

### Steps

1. Navigate to the **Mobile App** folder:  
   ```bash
   cd MobileApp
   ```

2. Install dependencies:  
   ```bash
   yarn install
   ```

3. Run the app:  
   - For Android:  
     ```bash
     npx react-native run-android
     ```
   - For iOS:  
     ```bash
     npx react-native run-ios
     ```

---

## ✅ Summary

- **Local Deployment** → Use `docker-compose` for quick setup.  
- **Cloud Deployment** → Use **AWS CDK + ECS Fargate + Load Balancer** for production-ready scalable deployment.  
- **Mobile App** → Deploy locally with React Native CLI.  
