System Overview
The DOST Request Tracker is a web-based request management system designed for the Department of Science and Technology (DOST) Regional Office. It streamlines the process of creating, tracking, approving, and printing purchase requests (PR) and service requests (RFS).

User Roles & Permissions
1. End Users

Submit new purchase or service requests

Edit and delete their own requests

View request history and status

Print completed forms

2. Approvers

Review pending requests

Approve or reject requests with digital signature

View all requests requiring their attention

Cannot create or edit requests

3. Administrators

Full access to all requests

Create, edit, and delete user accounts

Assign user roles (end user, approver, admin)

Activate or deactivate users

Access all system features

Core Features
Request Management

Create purchase requests (PR) with itemized lists (stock no., unit, description, quantity, unit cost, total)

Create service requests (RFS) with equipment lists for repair

Add full rows or minimal blank rows (only description/equipment name)

Edit existing requests

Delete requests

Search and filter requests by type, status, and approval state

Approval Workflow

Requests start as "pending approval"

Approvers review requests and can approve (with signature) or reject (with reason)

Notifications are sent to request creators when their request is approved or rejected

Approval status tracked (pending, approved, rejected)

Dashboard & Views

Dashboard shows recent requests

All requests page for browsing and management

Approvals page for approvers (filtered by pending, approved, rejected)

Forms page for generating printable documents

Printing System

Generate official Purchase Request forms (Appendix 60 format)

Generate Request for Service forms

Print-ready formatting with proper government document styling

Auto-fills form data from saved requests

User Management (Admin only)

Add new users with name, username, password, and role

Edit existing user details

Reset passwords

Enable/disable user accounts

Notifications

Real-time notification bell icon

Unread count badge

Notifications for new requests (to approvers)

Notifications for approval/rejection decisions (to request creators)

Mark all as read functionality

Technical Architecture
Frontend

HTML5, CSS3, JavaScript

Responsive design with custom CSS variables

Signature pad canvas for approvals

Dynamic form fields that change based on request type

Toast notifications for user feedback

Backend

PHP for server-side logic

MySQL database for data persistence

RESTful API-style endpoints (api.php)

Session-based authentication

SHA-256 password hashing

Database Structure

users table – user accounts, roles, status

requests table – all request data including workflow tracking fields

notifications table – user notifications and read status

Typical User Flow
End User:

Logs in → Dashboard

Clicks "New Request" → selects PR or RFS type

Fills in basic info (number, date, requester, fund source)

Adds items (full rows or blank rows)

Saves request → receives notification when approved/rejected

Can print the completed form

Approver:

Logs in → sees pending approvals

Reviews request details

Either approves (draws signature) or rejects (provides reason)

User receives automatic notification

Admin:

Full access to all requests

Can manage users (add, edit, delete)

Can view and manage all system data

Business Purpose
This system digitizes and automates the DOST Regional Office's internal request and approval process. It replaces paper-based forms, provides real-time tracking, ensures proper approval workflows, and generates official government documents. The system improves efficiency, transparency, and record-keeping for both procurement (PR) and maintenance/service (RFS) requests.
