import Text "mo:core/Text";
import Time "mo:core/Time";
import Map "mo:core/Map";
import List "mo:core/List";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";

actor {
  // Types
  type Inquiry = {
    name : Text;
    email : Text;
    phone : Text;
    message : Text;
    productInterest : Text;
    timestamp : Time.Time;
  };

  type Product = {
    name : Text;
    description : Text;
    category : Text;
  };

  type CompanyInfo = {
    tagline : Text;
    about : Text;
    address : Text;
    phone : Text;
  };

  // Storage
  let inquiriesMap = Map.empty<Time.Time, Inquiry>();
  let productsMap = Map.empty<Text, Product>();

  var companyInfo : ?CompanyInfo = null;

  // Initialize products
  public shared ({ caller }) func initializeProducts() : async () {
    productsMap.add(
      "Office/Home Container",
      {
        name = "Office/Home Container";
        description = "Versatile container for office or home use.";
        category = "Container";
      },
    );
    productsMap.add(
      "Porta Cabin",
      {
        name = "Porta Cabin";
        description = "Portable cabin for various uses.";
        category = "Cabin";
      },
    );
    productsMap.add(
      "Security Cabin",
      {
        name = "Security Cabin";
        description = "Secure cabin for security personnel.";
        category = "Cabin";
      },
    );
    productsMap.add(
      "Toilet Cabin",
      {
        name = "Toilet Cabin";
        description = "Portable toilet cabin for construction sites.";
        category = "Cabin";
      },
    );
    productsMap.add(
      "Bunk House",
      {
        name = "Bunk House";
        description = "Temporary housing solution.";
        category = "Cabin";
      },
    );
    productsMap.add(
      "Prefabricated Structure",
      {
        name = "Prefabricated Structure";
        description = "Prefabricated building solutions.";
        category = "Structure";
      },
    );
  };

  // Inquiries
  public shared ({ caller }) func submitInquiry(name : Text, email : Text, phone : Text, message : Text, productInterest : Text) : async () {
    let timestamp = Time.now();
    let inquiry : Inquiry = {
      name;
      email;
      phone;
      message;
      productInterest;
      timestamp;
    };
    inquiriesMap.add(timestamp, inquiry);
  };

  public query ({ caller }) func getAllInquiries() : async [Inquiry] {
    let list = List.empty<Inquiry>();
    let iter = inquiriesMap.values();
    iter.forEach(func(inquiry) { list.add(inquiry) });
    list.toArray();
  };

  // Products
  public query ({ caller }) func getProduct(name : Text) : async Product {
    switch (productsMap.get(name)) {
      case (null) { Runtime.trap("Product not found") };
      case (?product) { product };
    };
  };

  public query ({ caller }) func getAllProducts() : async [Product] {
    let list = List.empty<Product>();
    let iter = productsMap.values();
    iter.forEach(func(product) { list.add(product) });
    list.toArray();
  };

  // Company Info
  public shared ({ caller }) func setCompanyInfo(tagline : Text, about : Text, address : Text, phone : Text) : async () {
    companyInfo := ?{
      tagline;
      about;
      address;
      phone;
    };
  };

  public query ({ caller }) func getCompanyInfo() : async CompanyInfo {
    switch (companyInfo) {
      case (null) { Runtime.trap("Company info not set") };
      case (?info) { info };
    };
  };
};
