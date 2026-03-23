import Iter "mo:core/Iter";
import Time "mo:core/Time";
import Text "mo:core/Text";
import List "mo:core/List";
import Order "mo:core/Order";
import Map "mo:core/Map";
import Array "mo:core/Array";
import Int "mo:core/Int";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // TYPES
  type StudentId = Nat;
  type Amount = Nat;

  // Student Profile
  type StudentProfile = {
    name : Text;
    studentId : StudentId;
    email : Text;
    phone : Text;
    program : Text;
    year : Nat;
    advisor : Text;
    enrollmentDate : Int;
  };

  type PaymentRecord = {
    amount : Amount;
    date : Int;
  };

  type CourseName = Text;
  type CourseStatus = { #active; #completed };
  type Course = {
    code : Text;
    name : CourseName;
    instructor : Text;
    schedule : Text;
    location : Text;
    credits : Nat;
    status : CourseStatus;
  };

  type FeeBreakdown = {
    tuition : Amount;
    facilities : Amount;
    activity : Amount;
  };

  type StudentFees = {
    totalOutstanding : Amount;
    dueDate : Int;
    feeBreakdown : FeeBreakdown;
    paymentHistory : [PaymentRecord];
  };

  module StudentProfile {
    public func compare(profile1 : StudentProfile, profile2 : StudentProfile) : Order.Order {
      Nat.compare(profile1.studentId, profile2.studentId);
    };

    public func compareByName(profile1 : StudentProfile, profile2 : StudentProfile) : Order.Order {
      Text.compare(profile1.name, profile2.name);
    };
  };

  module Course {
    public func compare(course1 : Course, course2 : Course) : Order.Order {
      Text.compare(course1.code, course2.code);
    };
    public func compareByName(course1 : Course, course2 : Course) : Order.Order {
      Text.compare(course1.name, course2.name);
    };
  };

  module PaymentRecord {
    public func compare(payment1 : PaymentRecord, payment2 : PaymentRecord) : Order.Order {
      Int.compare(payment1.date, payment2.date);
    };
  };

  module StudentId {
    public func compare(id1 : StudentId, id2 : StudentId) : Order.Order {
      Nat.compare(id1, id2);
    };
  };

  module FeeBreakdown {
    public func compare(fee1 : FeeBreakdown, fee2 : FeeBreakdown) : Order.Order {
      Nat.compare(fee1.tuition + fee1.activity + fee1.facilities, fee2.tuition + fee2.activity + fee2.facilities);
    };
  };

  // MAPS FOR DATA STORAGE
  let profiles = Map.empty<StudentId, StudentProfile>();
  let courses = Map.empty<StudentId, [Course]>();
  let fees = Map.empty<StudentId, StudentFees>();

  // AUTHORIZATION STATE
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // QUERY FUNCTIONS

  public query ({ caller }) func getFees(studentId : StudentId) : async StudentFees {
    switch (fees.get(studentId)) {
      case (null) { Runtime.trap("Student fees record not found") };
      case (?record) { record };
    };
  };

  public query ({ caller }) func getAllStudentProfiles() : async [StudentProfile] {
    let profilesArray = profiles.values().toArray();
    profilesArray.sort();
  };

  public query ({ caller }) func getAllCoursesByStudentId(studentId : StudentId) : async [Course] {
    switch (courses.get(studentId)) {
      case (null) { [] };
      case (?studentCourses) { studentCourses.sort(Course.compareByName) };
    };
  };

  public query ({ caller }) func getStudentCourses(studentId : StudentId) : async [Course] {
    switch (courses.get(studentId)) {
      case (null) { [] };
      case (?studentCourses) { studentCourses };
    };
  };

  public query ({ caller }) func getStudentProfile(studentId : StudentId) : async StudentProfile {
    switch (profiles.get(studentId)) {
      case (null) { Runtime.trap("Student not found") };
      case (?profile) { profile };
    };
  };

  public query ({ caller }) func getPaymentHistory(studentId : StudentId) : async [PaymentRecord] {
    switch (fees.get(studentId)) {
      case (null) { Runtime.trap("Student not found") };
      case (?studentFees) { studentFees.paymentHistory.sort() };
    };
  };

  public query ({ caller }) func getAllStudentFeesSortedByTuition() : async [StudentFees] {
    let feesArray = fees.values().toArray();
    feesArray.sort(
      func(f1, f2) {
        Nat.compare(f1.feeBreakdown.tuition + f1.feeBreakdown.facilities + f1.feeBreakdown.activity, f2.feeBreakdown.tuition + f2.feeBreakdown.facilities + f2.feeBreakdown.activity);
      }
    );
  };

  public query ({ caller }) func getProfileAddPaymentsAndFees(studentId : StudentId) : async (StudentProfile, [PaymentRecord], StudentFees) {
    let profile = switch (profiles.get(studentId)) {
      case (null) { Runtime.trap("Student not found") };
      case (?profile) { profile };
    };
    let studentFees = switch (fees.get(studentId)) {
      case (null) { Runtime.trap("Fees not found") };
      case (?record) { record };
    };
    (profile, studentFees.paymentHistory.sort(), studentFees);
  };

  // UPDATE PROFILE

  public shared ({ caller }) func updateProfile(studentId : StudentId, profile : StudentProfile) : async () {
    profiles.add(studentId, profile);
  };

  // SEED SAMPLE DATA
  public shared ({ caller }) func seedSampleData() : async () {
    let sampleStudentId = 12345;
    let sampleProfile : StudentProfile = {
      name = "John Doe";
      studentId = sampleStudentId;
      email = "john.doe@email.com";
      phone = "123-456-7890";
      program = "Computer Science";
      year = 2;
      advisor = "Dr. Smith";
      enrollmentDate = Time.now();
    };

    let sampleCourse1 : Course = {
      code = "CS101";
      name = "Intro to Programming";
      instructor = "Prof. Smith";
      schedule = "MWF 10am";
      location = "Room 101";
      credits = 3;
      status = #active;
    };
    let sampleCourse2 : Course = {
      code = "MATH201";
      name = "Calculus II";
      instructor = "Prof. Lee";
      schedule = "TTh 2pm";
      location = "Room 203";
      credits = 4;
      status = #completed;
    };

    let samplePayment1 : PaymentRecord = {
      amount = 1000;
      date = Time.now();
    };
    let samplePayment2 : PaymentRecord = {
      amount = 500;
      date = Time.now();
    };

    let sampleFeeBreakdown : FeeBreakdown = {
      tuition = 2000;
      facilities = 300;
      activity = 150;
    };

    let sampleFees : StudentFees = {
      totalOutstanding = 2500;
      dueDate = Time.now() + 604800000000000;
      feeBreakdown = sampleFeeBreakdown;
      paymentHistory = [samplePayment1, samplePayment2];
    };

    profiles.add(sampleStudentId, sampleProfile);
    courses.add(sampleStudentId, [sampleCourse1, sampleCourse2]);
    fees.add(sampleStudentId, sampleFees);
  };
};
