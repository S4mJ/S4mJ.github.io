---
layout: single
title: "Dreamhack Wargame: Web Exercises"
tags: [CTF]
---
A collection of my original Dreamhack web challenge notes, organised by stage.

## Stage 1

My notes from working through the first stage of Dreamhack's web challenges.

### Overview
  
 Dreamhack is an online Korean collection of challenges from a variety of challenges. I am focusing on the web challenges starting at the stage 1 challenges outlined in this post.
  
### Challenges

#### Cookie

  We are first greeted with a basic web app that has a few tabs and a login function.
  
  <img src="/assets/images/DreamhackStage1/Cookie_Home.PNG" style="border:2px solid #696969; border-radius:1px" alt="">
  
  Looking at the source code we see default credentials for a guest account are commented out.
  
  <img src="/assets/images/DreamhackStage1/Cookie_Source.PNG" style="border:2px solid #696969; border-radius:1px" alt="">
  
  Logging in with these we get a message telling us that we aren't admin. Based on the name of the challenge there is a cookie called username with the current value of guest.
  
  <img src="/assets/images/DreamhackStage1/Cookie_Cookie.PNG" style="border:2px solid #696969; border-radius:1px" alt="">
  
  Change this to admin and we get the flag.
  
  DH{7952074b69ee388ab45432737f9b0c56}
  
  &nbsp;
  &nbsp;
  
#### Carve Party
  
  This is a fun challenge that just involves clicking a pumpkin 10000 times to eventually reveal the flag.
  
  <img src="/assets/images/DreamhackStage1/Carve_Home.png" style="border:2px solid #696969; border-radius:1px" alt="">
   
  I made a simple script for this that just uses the pyautogui library to left click 10000 times at the spot of my curser. A more elaborate way using positioning on the html document is possible but I would rather make my computer unusable for 15 minutes as the program does 10000 clicks.
   
  ```
  import pyautogui
   
  for i in range(10000):
     pyautogui.click()
  ```
   
  <img src="/assets/images/DreamhackStage1/Carve_10.png" style="border:2px solid #696969; border-radius:1px" alt="">
   
  Once it gets to 0 the flag appears under the pumpkin.
  
  DH{I_lik3_pumpk1n_pi3}
  
  &nbsp;
  &nbsp;
  
#### File Download 1

  This challenge gives us a web app that allows for memos to be uploaded and viewed.
  
  <img src="/assets/images/DreamhackStage1/Download_Memo.png" style="border:2px solid #696969; border-radius:1px" alt="">
  
  I made a test memo to see what happened and discovered that they can be read once uploaded using the read function. The syntax for this is `read?name=test`. Instead of reading my own memo I decided to read flag.py to get the flag. This was not the answer but going one directory down let us access the correct file.
  
  <img src="/assets/images/DreamhackStage1/Download_Flag.png" style="border:2px solid #696969; border-radius:1px" alt="">
  
  &nbsp;
  &nbsp;
  
#### XSS 1

  We are first brought to the main page with tabs for xss, memo and flag. 
  
  <img src="/assets/images/DreamhackStage1/XSS1_Home.PNG" style="border:2px solid #696969; border-radius:1px" alt="">
  
  XSS has a script alert 1 present in the url which sends the alert when you load the page. This shows that the website is vulnerable to XSS. 
  
  <img src="/assets/images/DreamhackStage1/XSS1_XSSPage.PNG" style="border:2px solid #696969; border-radius:1px" alt="">
  
  The memo page is the output for the web app. Anything you put into the URL is posted on the content section of the page.
  
  <img src="/assets/images/DreamhackStage1/XSS1_Memo.PNG" style="border:2px solid #696969; border-radius:1px" alt="">
  
  Looking at the source code we see 2 functions of importance. These are the flag and read_url functions. We can see that in these functions a cookie is created that has the flag. So we need to use XSS to read this cookie to get the flag.
  
  ```
  @app.route('/flag', methods=['GET', 'POST'])
  def flag():
    if request.method == 'GET':
        return render_template('flag.html')
    elif request.method == 'POST':
        xss = request.form.get('xss')
        if not read_url(xss, {'name': 'flag', 'value': FLAG}):
            return '<script>alert("wrong??");history.go(-1);</script>'

        return '<script>alert("good");history.go(-1);</script>'
  ```
  ```
  def read_url(url, cookie={'name': 'name', 'value': 'value'}):
    cookie.update({'domain':'127.0.0.1'})
    try:
        options = webdriver.ChromeOptions()
        for _ in ['headless', 'window-size=1920x1080', 'disable-gpu', 'no-sandbox', 'disable-dev-shm-usage']:
            options.add_argument(_)
        driver = webdriver.Chrome('/chromedriver', options=options)
        driver.implicitly_wait(3)
        driver.set_page_load_timeout(3)
        driver.get('http://127.0.0.1:8000/')
        driver.add_cookie(cookie)
        driver.get(f'http://127.0.0.1:8000/xss?xss={urllib.parse.quote(url)}')
    except:
        driver.quit()
        return False
    driver.quit()
    return True
  ```
  
  Having discovered the memo page earlier we know that this is an output and that we will need to use it to read the cookie. This is a simple script that uses the cookie as the output for the memo.
  
  ```
  <script> location.href="/memo?memo="+document.cookie; </script>
  ```
  
  When we go back to the memo page we see the flag output.
  
  DH{2c01577e9542ec24d68ba0ffb846508e}

  &nbsp;
  &nbsp;

#### Simple SQLi

  This is a simple SQLi challenge that gives a log in page and wants us to get admin access.
  
  <img src="/assets/images/DreamhackStage1/SQLI_Login.PNG" style="border:2px solid #696969; border-radius:1px" alt="">
   
  All we have to do is inject `admin"--` into the username section to gain access. Once logged in we have a plain text page with the flag.
  
  DH{1f136225e316add7bff3349ab1dd5400}
  
  &nbsp;
  &nbsp;
  
#### Pathtraversal

  We are given a get user info function that shows us the information based on 2 users that are in the system. These are admin and guest.
  
  <img src="/assets/images/DreamhackStage1/Path_GetInfo.PNG" style="border:2px solid #696969; border-radius:1px" alt="">
  
  The source code shows us the get_info function which takes in the user input userid and outputs it as the info. 
  
  ```
  @app.route('/get_info', methods=['GET', 'POST'])
  def get_info():
    if request.method == 'GET':
        return render_template('get_info.html')
    elif request.method == 'POST':
        userid = request.form.get('userid', '')
        info = requests.get(f'{API_HOST}/api/user/{userid}').text
        return render_template('get_info.html', info=info)
  ```
  
  When we enter guest and admin they are assigned to the values of 0 or 1 which handles the output. Any other entry results in undefined which means we cannot look at a file directly.  The solution to this is as simple as changing the file associated with a user in chrome developer tools.
  
  <img src="/assets/images/DreamhackStage1/Path_Dev.PNG" style="border:2px solid #696969; border-radius:1px" alt="">
  
  Once we refresh the page we get.
  
  <img src="/assets/images/DreamhackStage1/Path_Flag.PNG" style="border:2px solid #696969; border-radius:1px" alt="">

  


## Stage 2

Continuing my Dreamhack web challenge series with the second stage.

### Overview
  
 Dreamhack is an online Korean collection of challenges from a variety of challenges. I am focusing on the web challenges and am now at stage 2.
  
### Challenges

#### CSRF 1

  We are first shown a home menu with 4 different pages that we can access.
  
  <img src="/assets/images/DreamhackStage2/CSRF_Home.PNG" style="border:2px solid #696969; border-radius:1px" alt="">
  
  The memo page is the same as in prior challenges and acts as an output for anything we enter or the flag. Just like XSS we have a page for submitting a payload to get the flag. Without any other obvious solution in the source code we can assume that to get that flag we must access the notice_flag page which requires admin access.
  
  <img src="/assets/images/DreamhackStage2/CSRF_Admin.PNG" style="border:2px solid #696969; border-radius:1px" alt="">
  
  Usually a CSRF exploit involves a malicious web page with a hidden item that changes something on a legitimate site. In this case we can assume that the legitimate site is the notice_flag page and that the exploit goes in the flag form.
  
  <img src="/assets/images/DreamhackStage2/CSRF_SubmitFlag.PNG" style="border:2px solid #696969; border-radius:1px" alt="">
  
  In this case we will use an image item that opens that page with the userid set to admin. This will be executed by the system so it will be accepted.
  
  ```
  <img src="/admin/notice_flag?userid=admin">
  ```
  
  After executing, the flag is output to the memo page.
  
  <img src="/assets/images/DreamhackStage2/CSRF_Memo.PNG" style="border:2px solid #696969; border-radius:1px" alt="">
  
  &nbsp;
  &nbsp;
  
#### Command Injection 1
  
  This challenge involves a function for pinging IP addresses.
  
  <img src="/assets/images/DreamhackStage2/Command_Ping.PNG" style="border:2px solid #696969; border-radius:1px" alt="">
  
  Looking at the code we can see that it is using what we input and executing it as a terminal command.
  
  <img src="/assets/images/DreamhackStage2/Command_Code.PNG" style="border:2px solid #696969; border-radius:1px" alt="">
  
  Whilst the form input must be an IP we can edit the request in burp suite and change it to include extra commands. The first payload I tried executes the `ls` command to see if we can access the flag in the current directory. The quotation marks are required to break out of the ones filled in by the command.
  
  ```
  0.0.0.0"+|+"ls
  ```
  
  <img src="/assets/images/DreamhackStage2/Command_ls.PNG" style="border:2px solid #696969; border-radius:1px" alt="">
  
  As we can see this has worked and gives us the name of the flag file. We can read this flag with the following payload.
  
  ```
  0.0.0.0"+|+cat+"flag.py
  ```
  
  <img src="/assets/images/DreamhackStage2/Command_Flag.PNG" style="border:2px solid #696969; border-radius:1px" alt="">
  
  &nbsp;
  &nbsp;
  
#### Image Storage

  This challenge involves a function for uploading files. Having seen something similar in a HackTheBox machine I already had a php webshell ready to try upload.
  
  <img src="/assets/images/DreamhackStage2/Image_Upload.PNG" style="border:2px solid #696969; border-radius:1px" alt="">

  When the webshell is selected it is uploaded and accessable at `uploads/webshell.php`.
  
  <img src="/assets/images/DreamhackStage2/Image_Webshell.PNG" style="border:2px solid #696969; border-radius:1px" alt="">
  
  We can then use the `cat` command to read the flag.
  
  <img src="/assets/images/DreamhackStage2/Image_Flag.PNG" style="border:2px solid #696969; border-radius:1px" alt="">
  
  &nbsp;
  &nbsp;
  
#### Proxy 1

  This challenge involved a web socket form that can be leveraged to gain access to an admin page with the flag.
  
  <img src="/assets/images/DreamhackStage2/Socket_Form.PNG" style="border:2px solid #696969; border-radius:1px" alt="">
  
  Looking at the code we see 2 functions of relevance. The first is the requirements to access the admin page. We can also see that the app is running on port 8000.
  
  <img src="/assets/images/DreamhackStage2/Socket_Admin.PNG" style="border:2px solid #696969; border-radius:1px" alt="">
  
  We can see that among other headers and body values it requires that the request come from localhost. This is where the socket comes in.
  
  <img src="/img/DreamhackStage2/Socket_Socket.PNG" style="border:2px solid #696969; border-radius:1px" alt="">
  
  The code tells us that the socket takes in the host, port and data for the request. As we want the admin page to see this coming from localhost we will use 127.0.0.1 for the host and port 8000. In the data section of the request we need to fill out the required headers and body variable.
  
  ```
  POST /admin HTTP/1.1
  User-Agent: Admin Browser
  DreamhackUser: admin
  Cookie: admin=true
  Content-Length: 12
  Content-Type: application/x-www-form-urlencoded

  userid=admin
  ```
  
  Once sent we get back the response containing the flag.
  
  <img src="/assets/images/DreamhackStage2/Socket_Flag.PNG" style="border:2px solid #696969; border-radius:1px" alt="">
  
  &nbsp;
  &nbsp;
  
#### PHP 1

  This challenge gives us a basic web page with a list of pages to access including the flag.php however we cannot access this directly.
  
  <img src="/assets/images/DreamhackStage2/PHP_HomeList.PNG" style="border:2px solid #696969; border-radius:1px" alt="">
  
  We are given source code for 3 files one of which has an inportant line that shows us what to exploit.
  
  <img src="/assets/images/DreamhackStage2/PHP_Include.PNG" style="border:2px solid #696969; border-radius:1px" alt="">
  
  The include function in php reads a file and executes the php code inside of it. We see that `.php` is included already so out payload will only need the file name without the extension. I first tried to access it directly to see if I could read the file.
  
  <img src="/assets/images/DreamhackStage2/PHP_BasicFlag.PNG" style="border:2px solid #696969; border-radius:1px" alt="">
  
  This tells us that we need to see the flag variable. To do so we use php wrappers to read the file. This is done using the `php://filter` wrapper where we can specify the resource as the flag file and can base64 encode it to bypass any controls in place.
  
  ```
  ?page=php://filter/read=convert.base64-encode/resource=../uploads/flag
  ```
  
  <img src="/assets/images/DreamhackStage2/PHP_Base64.PNG" style="border:2px solid #696969; border-radius:1px" alt="">
  
  We can decrypt this base64 string to get a php output with the flag.
  
  <img src="/assets/images/DreamhackStage2/PHP_Flag.PNG" style="border:2px solid #696969; border-radius:1px" alt="">
  
  &nbsp;
  &nbsp;
  
#### Simple SSTI

  Based on the name of the challenge and the following code we know Server Side Template Injection is possible as user input is allowed to be entered into the template with no filtering.
  
  <img src="/assets/images/DreamhackStage2/SSTI_Code.PNG" style="border:2px solid #696969; border-radius:1px" alt="">
   
  Starting with basic payloads to identify the engine I used `{7*7}` which didn't work so I tried `{{7*7}}` which was evaluated as expected.
  
  <img src="/assets/images/DreamhackStage2/SSTI_49.PNG" style="border:2px solid #696969; border-radius:1px" alt="">
  
  Doing some reading on flash and jinja payloads I found that config.items() could be entered to reveal a number of sensitive values, credentials and in particular a secret key. This interested me as the code contains the line `app.secret_key = FLAG`. Using this config.items() payload I was able to get a list of the items including the secret key that contained the flag.
  
  <img src="/assets/images/DreamhackStage2/SSTI_Flag.PNG" style="border:2px solid #696969; border-radius:1px" alt="">


## Stage 3

My writeups for the third stage of Dreamhack's web challenges.

### Overview
  
 Dreamhack is an online Korean collection of challenges from a variety of challenges. I am focusing on the web challenges and am now at stage 3.
  
### Challenges

#### Login 1
  
  This challenge is about gaining access to an admin account to gain the flag. It involves exploiting a race condition to change the password of the admin user. We are shown the login function as well as register and forgot password functions. At this stage the attack vector could be in any one of these so we need to look at the code.
  
  <img src="/assets/images/DreamhackStage3/Login_Home.PNG" style="border:2px solid #696969; border-radius:1px" alt="">
  
  The python application includes code for all 3 functions but we will be focusing on forgot_password. There are a few points of interest here. Firstly, we can see that for each request the program will sleep for 1 second. This is what will later allow us to exploit it. We also see that you can only submit 5 forgot_password requests before being locked out of it. This is what needs to be exploited. We essentially have 1 second from the time the first request goes out to submit as many requests as possible to excede the 5 request limit. If each of those contains a different backup code then we can bruteforce all of them. There are only 100 possible backup codes so we need a script to send  100 requests.
  
  <img src="/assets/images/DreamhackStage3/Login_Code.PNG" style="border:2px solid #696969; border-radius:1px" alt="">
  
  I was originally planning on using `admin` as the userid. When testing it though it was not a valid userid. Looking at the code once more I noticed the `user/idx` path. This allows you to search for information on users based on their id number instead of the name. Starting at 0 I found 17 accounts including the one I made as a test. Each one gave 3 lines of information. The UserID associated with it, the UserName associated with it and the UserLevel. The userlevel is either 1 or 0 where 1 is an admin account and 0 is a guest account. I found the users coconut, lemon, potato, peach and orange all of which were admin accounts.  The following is an example output for the user `coconut`.
  
  <img src="/assets/images/DreamhackStage3/Login_Coconut.PNG" style="border:2px solid #696969; border-radius:1px" alt="">
  
  Having found valid admin accounts we now need to make the script to exploit this. The script to do this is simple and makes use of the requests and threading libraries. We specify the URL and parameters for the form and send each request in its own thread.
  
  <img src="/assets/images/DreamhackStage3/Login_Script.PNG" style="border:2px solid #696969; border-radius:1px" alt="">
  
  When we do this the password for that user should have changed and we can login with it. When we log in we are brought to this admin login page which confirms that we have gained access. 
  
  <img src="/assets/images/DreamhackStage3/Login_AdminHome.PNG" style="border:2px solid #696969; border-radius:1px" alt="">
  
  Finally, to get the flag we can click the admin link at the top and the flag is output on a plaintext document.
  
  DH{4b308b526834909157a73567075c9ab7}

  &nbsp;
  &nbsp;
