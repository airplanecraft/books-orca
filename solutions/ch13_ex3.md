# Exercise 3 of chapter 13: the first paragraph of a report

For the failure of Output 13.6, which is the agent's own, ours reads like this:

> DeepSeek Harness 0.2.2-rc.5 on macOS, Node 25.6.0, model deepseek-flash.
> Ran: sh ch13/wrong-address.sh
> Got: dsh: HTTP_404: Not Found (request_id: d531c870-809f-43c9-8cf4-f461b74c8d32), exit 1.
> Log attached: ~/.dsh/sessions/, the folder dsh wrote for that run

The request id is the one of Output 13.6; it differs on every run. Orca's version is not in the first line, because Orca did not take part: the script runs dsh directly. The paragraph of section 13.6 names Orca's version and Orca's logs, because that failure was Orca's.
