from flask import Flask, render_template, request, redirect, url_for, session, jsonify
from flask_mysqldb import MySQL
import MySQLdb.cursors
import re
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__)

# Change this to your secret key
app.secret_key = 'your_secret_key_here'

# MySQL configurations
app.config['MYSQL_HOST'] = 'localhost'
app.config['MYSQL_USER'] = 'root'
app.config['MYSQL_PASSWORD'] = 'omkar@123'
app.config['MYSQL_DB'] = 'scheme_finder'
app.config['MYSQL_CURSORCLASS'] = 'DictCursor'

mysql = MySQL(app)

# Home Route
@app.route('/')
def home():
    return render_template('home.html')

# Schemes Route
@app.route('/schemes')
def schemes():
    cursor = mysql.connection.cursor(MySQLdb.cursors.DictCursor)
    cursor.execute('SELECT * FROM schemes ORDER BY id DESC')
    schemes = cursor.fetchall()
    return render_template('schemes.html', schemes=schemes)

# Scholarships Route
@app.route('/scholarships')
def scholarships():
    cursor = mysql.connection.cursor(MySQLdb.cursors.DictCursor)
    cursor.execute('SELECT * FROM scholarships ORDER BY id DESC')
    scholarships = cursor.fetchall()
    return render_template('scholarships.html', scholarships=scholarships)

# Eligibility Checker Route
@app.route('/eligibility', methods=['GET', 'POST'])
def eligibility():
    if request.method == 'POST':
        income = float(request.form['income'])
        state = request.form['state']
        category = request.form['category']
        education = request.form['education']
        
        cursor = mysql.connection.cursor(MySQLdb.cursors.DictCursor)
        
        # Query schemes based on eligibility
        query = """
            SELECT * FROM schemes 
            WHERE (income_limit IS NULL OR income_limit >= %s)
            AND (state = %s OR state = 'All India')
            AND (category = %s OR category = 'All')
        """
        cursor.execute(query, (income, state, category))
        eligible_schemes = cursor.fetchall()
        
        # Query scholarships based on eligibility
        query2 = """
            SELECT * FROM scholarships 
            WHERE (state = %s OR state = 'All India')
        """
        cursor.execute(query2, (state,))
        eligible_scholarships = cursor.fetchall()
        
        return render_template('eligibility.html', 
                             schemes=eligible_schemes, 
                             scholarships=eligible_scholarships,
                             submitted=True)
    
    return render_template('eligibility.html', submitted=False)

# Admin Login Route
@app.route('/admin', methods=['GET', 'POST'])
def admin_login():
    msg = ''
    if request.method == 'POST' and 'username' in request.form and 'password' in request.form:
        username = request.form['username']
        password = request.form['password']
        
        cursor = mysql.connection.cursor(MySQLdb.cursors.DictCursor)
        cursor.execute('SELECT * FROM admin WHERE username = %s', (username,))
        admin = cursor.fetchone()
        
        if admin and check_password_hash(admin['password'], password):
            session['loggedin'] = True
            session['admin_id'] = admin['id']
            session['username'] = admin['username']
            return redirect(url_for('admin_dashboard'))
        else:
            msg = 'Incorrect username/password!'
    
    return render_template('admin_login.html', msg=msg)

# Admin Dashboard Route
@app.route('/admin/dashboard')
def admin_dashboard():
    if 'loggedin' in session:
        cursor = mysql.connection.cursor(MySQLdb.cursors.DictCursor)
        cursor.execute('SELECT * FROM schemes ORDER BY id DESC')
        schemes = cursor.fetchall()
        
        cursor.execute('SELECT * FROM scholarships ORDER BY id DESC')
        scholarships = cursor.fetchall()
        
        return render_template('admin_dashboard.html', schemes=schemes, scholarships=scholarships)
    return redirect(url_for('admin_login'))

# Add Scheme Route
@app.route('/admin/add_scheme', methods=['POST'])
def add_scheme():
    if 'loggedin' in session and request.method == 'POST':
        scheme_name = request.form['scheme_name']
        description = request.form['description']
        category = request.form['category']
        state = request.form['state']
        income_limit = request.form['income_limit'] if request.form['income_limit'] else None
        official_link = request.form['official_link']
        
        cursor = mysql.connection.cursor(MySQLdb.cursors.DictCursor)
        cursor.execute('''
            INSERT INTO schemes (scheme_name, description, category, state, income_limit, official_link) 
            VALUES (%s, %s, %s, %s, %s, %s)
        ''', (scheme_name, description, category, state, income_limit, official_link))
        mysql.connection.commit()
        
        return redirect(url_for('admin_dashboard'))
    return redirect(url_for('admin_login'))

# Add Scholarship Route
@app.route('/admin/add_scholarship', methods=['POST'])
def add_scholarship():
    if 'loggedin' in session and request.method == 'POST':
        name = request.form['name']
        provider = request.form['provider']
        amount = request.form['amount']
        state = request.form['state']
        official_link = request.form['official_link']
        
        cursor = mysql.connection.cursor(MySQLdb.cursors.DictCursor)
        cursor.execute('''
            INSERT INTO scholarships (name, provider, amount, state, official_link) 
            VALUES (%s, %s, %s, %s, %s)
        ''', (name, provider, amount, state, official_link))
        mysql.connection.commit()
        
        return redirect(url_for('admin_dashboard'))
    return redirect(url_for('admin_login'))

# Delete Scheme Route
@app.route('/admin/delete_scheme/<int:id>')
def delete_scheme(id):
    if 'loggedin' in session:
        cursor = mysql.connection.cursor(MySQLdb.cursors.DictCursor)
        cursor.execute('DELETE FROM schemes WHERE id = %s', (id,))
        mysql.connection.commit()
        return redirect(url_for('admin_dashboard'))
    return redirect(url_for('admin_login'))

# Delete Scholarship Route
@app.route('/admin/delete_scholarship/<int:id>')
def delete_scholarship(id):
    if 'loggedin' in session:
        cursor = mysql.connection.cursor(MySQLdb.cursors.DictCursor)
        cursor.execute('DELETE FROM scholarships WHERE id = %s', (id,))
        mysql.connection.commit()
        return redirect(url_for('admin_dashboard'))
    return redirect(url_for('admin_login'))

# Edit Scheme Route
@app.route('/admin/edit_scheme/<int:id>', methods=['POST'])
def edit_scheme(id):
    if 'loggedin' in session and request.method == 'POST':
        scheme_name = request.form['scheme_name']
        description = request.form['description']
        category = request.form['category']
        state = request.form['state']
        income_limit = request.form['income_limit'] if request.form['income_limit'] else None
        official_link = request.form['official_link']
        
        cursor = mysql.connection.cursor(MySQLdb.cursors.DictCursor)
        cursor.execute('''
            UPDATE schemes 
            SET scheme_name=%s, description=%s, category=%s, state=%s, income_limit=%s, official_link=%s 
            WHERE id=%s
        ''', (scheme_name, description, category, state, income_limit, official_link, id))
        mysql.connection.commit()
        
        return redirect(url_for('admin_dashboard'))
    return redirect(url_for('admin_login'))

# Edit Scholarship Route
@app.route('/admin/edit_scholarship/<int:id>', methods=['POST'])
def edit_scholarship(id):
    if 'loggedin' in session and request.method == 'POST':
        name = request.form['name']
        provider = request.form['provider']
        amount = request.form['amount']
        state = request.form['state']
        official_link = request.form['official_link']
        
        cursor = mysql.connection.cursor(MySQLdb.cursors.DictCursor)
        cursor.execute('''
            UPDATE scholarships 
            SET name=%s, provider=%s, amount=%s, state=%s, official_link=%s 
            WHERE id=%s
        ''', (name, provider, amount, state, official_link, id))
        mysql.connection.commit()
        
        return redirect(url_for('admin_dashboard'))
    return redirect(url_for('admin_login'))

# Logout Route
@app.route('/admin/logout')
def admin_logout():
    session.pop('loggedin', None)
    session.pop('admin_id', None)
    session.pop('username', None)
    return redirect(url_for('admin_login'))

# Filter Schemes API
@app.route('/api/filter_schemes')
def filter_schemes():
    state = request.args.get('state', '')
    category = request.args.get('category', '')
    
    cursor = mysql.connection.cursor(MySQLdb.cursors.DictCursor)
    
    query = "SELECT * FROM schemes WHERE 1=1"
    params = []
    
    if state and state != 'all':
        query += " AND (state = %s OR state = 'All India')"
        params.append(state)
    
    if category and category != 'all':
        query += " AND category = %s"
        params.append(category)
    
    cursor.execute(query, params)
    schemes = cursor.fetchall()
    
    return jsonify(schemes)

# Filter Scholarships API
@app.route('/api/filter_scholarships')
def filter_scholarships():
    state = request.args.get('state', '')
    
    cursor = mysql.connection.cursor(MySQLdb.cursors.DictCursor)
    
    query = "SELECT * FROM scholarships WHERE 1=1"
    params = []
    
    if state and state != 'all':
        query += " AND (state = %s OR state = 'All India')"
        params.append(state)
    
    cursor.execute(query, params)
    scholarships = cursor.fetchall()
    
    return jsonify(scholarships)

if __name__ == '__main__':
    app.run(debug=True)