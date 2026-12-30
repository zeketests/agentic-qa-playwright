@KAN-11 @search
Feature: KAN-11 · Product search

  Scenario Outline: searching for "<term>" lists only the matching products
    Given I am on the search page
    When I search for "<term>"
    Then I see the results summary for "<term>"
    And the results list only these products:
      | name     | price     |
      | <first>  | <price 1> |
      | <second> | <price 2> |

    @smoke
    Examples:
      | term   | first       | price 1 | second      | price 2 |
      | jacket | Grey jacket | £55.00  | Noir jacket | £60.00  |

    Examples:
      | term    | first          | price 1 | second        | price 2 |
      | sandals | Bronze sandals | £39.99  | White sandals | £25.00  |
