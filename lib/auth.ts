import { NextAuthOptions } from 'next-auth'
import { Role } from '@/types'
import GoogleProvider from 'next-auth/providers/google'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import connectDB from './mongodb'
import User from './models/User'

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Mot de passe', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email et mot de passe requis')
        }

        await connectDB()
        const user = await User.findOne({ email: credentials.email })

        if (!user || !user.password) {
          throw new Error('Email ou mot de passe incorrect')
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.password
        )

        if (!isPasswordValid) {
          throw new Error('Email ou mot de passe incorrect')
        }

        // Mettre à jour la dernière connexion
        await User.findByIdAndUpdate(user._id, {
          lastLogin: new Date(),
        })

        return {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          image: user.image,
          role: user.role,
        }
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === 'google') {
        await connectDB()
        const existingUser = await User.findOne({ email: user.email })

        if (existingUser) {
          // Mettre à jour l'image si nécessaire
          if (user.image && user.image !== existingUser.image) {
            await User.findByIdAndUpdate(existingUser._id, {
              image: user.image,
              lastLogin: new Date(),
            })
          } else {
            await User.findByIdAndUpdate(existingUser._id, {
              lastLogin: new Date(),
            })
          }
        } else {
          // Créer un nouvel utilisateur
          await User.create({
            name: user.name,
            email: user.email,
            image: user.image,
            role: 'user',
            lastLogin: new Date(),
          })
        }
      }
      return true
    },
    async jwt({ token, user, account }) {
      // Si c'est une nouvelle connexion
      if (user) {
        await connectDB()
        const dbUser = await User.findOne({ email: user.email })
        if (dbUser) {
          token.id = dbUser._id.toString()
          token.role = dbUser.role
          token.name = dbUser.name
          token.email = dbUser.email
          token.image = dbUser.image
        } else {
          // Utilisateur supprimé, invalider le token
          return null as any
        }
      } else if (token.id) {
        // Vérifier que l'utilisateur existe toujours en BDD
        await connectDB()
        const dbUser = await User.findById(token.id)
        if (!dbUser) {
          // Utilisateur supprimé, invalider le token
          return null as any
        }
        // Mettre à jour le rôle si nécessaire
        token.role = dbUser.role
        token.name = dbUser.name
        token.email = dbUser.email
        token.image = dbUser.image
      }
      return token
    },
    async session({ session, token }) {
      // Si le token est null (utilisateur supprimé), invalider la session
      if (!token || !token.id) {
        return null as any
      }
      
      if (session.user) {
        session.user.id = token.id as string
        session.user.role = token.role as Role
        session.user.name = (token as any).name as string
        session.user.email = (token as any).email as string
        session.user.image = (token as any).image as string
      }
      return session
    },
  },
  pages: {
    signIn: '/login',
    signOut: '/logout',
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 jours
  },
  cookies: {
    sessionToken: {
      name: process.env.NODE_ENV === 'production' 
        ? '__Secure-next-auth.session-token'
        : 'next-auth.session-token',
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
      },
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
  debug: process.env.NEXTAUTH_DEBUG === 'true',
}

